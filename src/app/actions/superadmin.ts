"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

/**
 * Update organization subscription (Super Admin only)
 */
export async function updateOrgSubscription(
  orgId: string,
  status: "trial" | "active" | "past_due" | "canceled",
  seatsTotal: number,
  periodEnd: string
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "No autenticado" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "SUPER_ADMIN") {
    return { error: "No autorizado" };
  }

  const { error } = await supabase
    .from("org_subscriptions")
    .update({
      status,
      seats_total: seatsTotal,
      period_end: periodEnd,
      updated_at: new Date().toISOString(),
    })
    .eq("org_id", orgId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/superadmin/organizations");
  return { success: true };
}
