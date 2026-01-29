"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomBytes } from "crypto";

/**
 * Signup: Create organization and admin user
 */
export async function signupOrg(
  email: string,
  password: string,
  fullName: string,
  orgName: string
) {
  const supabase = await createClient();

  // Create auth user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (authError || !user) {
    return { error: authError?.message || "Error al crear usuario" };
  }

  // Generate org slug
  const slug = orgName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  // Create organization
  const { data: org, error: orgError } = await supabase
    .from("organizations")
    .insert({
      name: orgName,
      slug,
    })
    .select()
    .single();

  if (orgError || !org) {
    // Rollback: delete user
    await supabase.auth.admin.deleteUser(user.id);
    return { error: orgError?.message || "Error al crear organización" };
  }

  // Update profile with org and role
  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      org_id: org.id,
      role: "ORG_ADMIN",
      full_name: fullName,
      start_date: new Date().toISOString().split("T")[0],
    })
    .eq("id", user.id);

  if (profileError) {
    return { error: profileError.message };
  }

  // Create org_member
  const { error: memberError } = await supabase.from("org_members").insert({
    org_id: org.id,
    user_id: user.id,
    role_in_org: "ORG_ADMIN",
    status: "active",
  });

  if (memberError) {
    return { error: memberError.message };
  }

  // Create subscription (trial 14 days)
  const periodEnd = new Date();
  periodEnd.setDate(periodEnd.getDate() + 14);

  const { error: subError } = await supabase
    .from("org_subscriptions")
    .insert({
      org_id: org.id,
      status: "trial",
      seats_total: 10,
      seats_used: 1,
      period_start: new Date().toISOString().split("T")[0],
      period_end: periodEnd.toISOString().split("T")[0],
    });

  if (subError) {
    return { error: subError.message };
  }

  // Create default categories for user
  const defaultCategories = [
    { name: "Alimentación", kind: "EXPENSE" },
    { name: "Transporte", kind: "EXPENSE" },
    { name: "Servicios", kind: "EXPENSE" },
    { name: "Entretenimiento", kind: "EXPENSE" },
    { name: "Salud", kind: "EXPENSE" },
    { name: "Educación", kind: "EXPENSE" },
    { name: "Ropa", kind: "EXPENSE" },
    { name: "Otros", kind: "EXPENSE" },
    { name: "Salario", kind: "INCOME" },
    { name: "Freelance", kind: "INCOME" },
    { name: "Inversiones", kind: "INCOME" },
    { name: "Otros ingresos", kind: "INCOME" },
  ];

  const categoriesToInsert = defaultCategories.map((cat) => ({
    org_id: org.id,
    user_id: user.id,
    name: cat.name,
    kind: cat.kind,
    is_default: true,
  }));

  const { error: catError } = await supabase
    .from("categories")
    .insert(categoriesToInsert);

  if (catError) {
    console.error("Error creating default categories:", catError);
    // Non-critical, continue
  }

  revalidatePath("/", "layout");
  redirect("/app");
}

/**
 * Create invite for employee
 */
export async function createInvite(email: string, role: "ORG_ADMIN" | "EMPLOYEE" = "EMPLOYEE") {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "No autenticado" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("org_id, role")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.org_id) {
    return { error: "No perteneces a una organización" };
  }

  if (profile.role !== "SUPER_ADMIN" && profile.role !== "ORG_ADMIN") {
    return { error: "No tienes permisos para invitar" };
  }

  // Check subscription
  const { data: subscription } = await supabase
    .from("org_subscriptions")
    .select("seats_total, seats_used")
    .eq("org_id", profile.org_id)
    .single();

  if (subscription && subscription.seats_used >= subscription.seats_total) {
    return { error: "No hay asientos disponibles" };
  }

  // Generate token
  const token = randomBytes(32).toString("hex");

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  const { data: invite, error } = await supabase
    .from("org_invites")
    .insert({
      org_id: profile.org_id,
      email,
      role,
      token,
      expires_at: expiresAt.toISOString(),
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // TODO: Send email with invite link
  const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/invite/${token}`;

  return { success: true, invite, inviteUrl };
}

/**
 * Accept invite and create account
 */
export async function acceptInvite(
  token: string,
  email: string,
  password: string,
  fullName: string
) {
  const supabase = await createClient();

  // Get invite
  const { data: invite, error: inviteError } = await supabase
    .from("org_invites")
    .select("*")
    .eq("token", token)
    .is("accepted_at", null)
    .single();

  if (inviteError || !invite) {
    return { error: "Invitación inválida o expirada" };
  }

  if (new Date(invite.expires_at) < new Date()) {
    return { error: "La invitación ha expirado" };
  }

  if (invite.email.toLowerCase() !== email.toLowerCase()) {
    return { error: "El email no coincide con la invitación" };
  }

  // Check subscription seats
  const { data: subscription } = await supabase
    .from("org_subscriptions")
    .select("seats_total, seats_used")
    .eq("org_id", invite.org_id)
    .single();

  if (subscription && subscription.seats_used >= subscription.seats_total) {
    return { error: "No hay asientos disponibles" };
  }

  // Create auth user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (authError || !user) {
    return { error: authError?.message || "Error al crear usuario" };
  }

  // Update profile
  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      org_id: invite.org_id,
      role: "EMPLOYEE",
      full_name: fullName,
      start_date: new Date().toISOString().split("T")[0],
    })
    .eq("id", user.id);

  if (profileError) {
    return { error: profileError.message };
  }

  // Create org_member
  const { error: memberError } = await supabase.from("org_members").insert({
    org_id: invite.org_id,
    user_id: user.id,
    role_in_org: invite.role,
    status: "active",
  });

  if (memberError) {
    return { error: memberError.message };
  }

  // Mark invite as accepted
  await supabase
    .from("org_invites")
    .update({ accepted_at: new Date().toISOString() })
    .eq("id", invite.id);

  // Create default categories
  const defaultCategories = [
    { name: "Alimentación", kind: "EXPENSE" },
    { name: "Transporte", kind: "EXPENSE" },
    { name: "Servicios", kind: "EXPENSE" },
    { name: "Entretenimiento", kind: "EXPENSE" },
    { name: "Salud", kind: "EXPENSE" },
    { name: "Educación", kind: "EXPENSE" },
    { name: "Ropa", kind: "EXPENSE" },
    { name: "Otros", kind: "EXPENSE" },
    { name: "Salario", kind: "INCOME" },
    { name: "Freelance", kind: "INCOME" },
    { name: "Inversiones", kind: "INCOME" },
    { name: "Otros ingresos", kind: "INCOME" },
  ];

  const categoriesToInsert = defaultCategories.map((cat) => ({
    org_id: invite.org_id,
    user_id: user.id,
    name: cat.name,
    kind: cat.kind,
    is_default: true,
  }));

  await supabase.from("categories").insert(categoriesToInsert);

  revalidatePath("/", "layout");
  redirect("/app");
}
