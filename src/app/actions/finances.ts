"use server";

import { createClient } from "@/lib/supabase/server";
import { awardPoints } from "@/lib/points";
import { revalidatePath } from "next/cache";

/**
 * Create account
 */
export async function createAccount(
  name: string,
  type: "CASH" | "BANK" | "CARD" | "SAVINGS" | "INVESTMENT",
  currency: string = "MXN",
  openingBalance: number = 0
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
    .select("org_id")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.org_id) {
    return { error: "No perteneces a una organización" };
  }

  const { data: account, error } = await supabase
    .from("accounts")
    .insert({
      user_id: user.id,
      org_id: profile.org_id,
      name,
      type,
      currency,
      opening_balance: openingBalance,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // Award points
  await awardPoints(user.id, profile.org_id, "ACCOUNT_CREATED", "accounts", account.id);

  revalidatePath("/app/finanzas");
  return { success: true, account };
}

/**
 * Create transaction
 */
export async function createTransaction(
  accountId: string,
  kind: "INCOME" | "EXPENSE" | "TRANSFER",
  amount: number,
  occurredAt: string,
  categoryId?: string,
  note?: string,
  transferAccountId?: string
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
    .select("org_id")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.org_id) {
    return { error: "No perteneces a una organización" };
  }

  const { data: transaction, error } = await supabase
    .from("transactions")
    .insert({
      org_id: profile.org_id,
      user_id: user.id,
      account_id: accountId,
      kind,
      amount: Math.abs(amount),
      occurred_at: occurredAt,
      category_id: categoryId || null,
      note: note || null,
      transfer_account_id: transferAccountId || null,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // Award points
  const eventKey = kind === "EXPENSE" ? "TX_EXPENSE_CREATED" : "TX_INCOME_CREATED";
  await awardPoints(user.id, profile.org_id, eventKey, "transactions", transaction.id);

  revalidatePath("/app/finanzas");
  return { success: true, transaction };
}

/**
 * Create budget
 */
export async function createBudget(month: string, name?: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "No autenticado" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("org_id")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.org_id) {
    return { error: "No perteneces a una organización" };
  }

  const { data: budget, error } = await supabase
    .from("budgets")
    .insert({
      org_id: profile.org_id,
      user_id: user.id,
      month,
      name: name || `Presupuesto ${month}`,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // Award points
  await awardPoints(user.id, profile.org_id, "BUDGET_CREATED", "budgets", budget.id);

  revalidatePath("/app/finanzas/presupuestos");
  return { success: true, budget };
}

/**
 * Create budget item
 */
export async function createBudgetItem(
  budgetId: string,
  categoryId: string,
  limitAmount: number
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "No autenticado" };
  }

  const { data: budget } = await supabase
    .from("budgets")
    .select("user_id")
    .eq("id", budgetId)
    .single();

  if (!budget || budget.user_id !== user.id) {
    return { error: "No autorizado" };
  }

  const { data: item, error } = await supabase
    .from("budget_items")
    .insert({
      budget_id: budgetId,
      category_id: categoryId,
      limit_amount: limitAmount,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/app/finanzas/presupuestos");
  return { success: true, item };
}

/**
 * Create income source
 */
export async function createIncomeSource(name: string, kind?: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "No autenticado" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("org_id")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.org_id) {
    return { error: "No perteneces a una organización" };
  }

  const { data: source, error } = await supabase
    .from("income_sources")
    .insert({
      org_id: profile.org_id,
      user_id: user.id,
      name,
      kind: kind || null,
      active: true,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // Award points
  await awardPoints(user.id, profile.org_id, "INCOME_SOURCE_CREATED", "income_sources", source.id);

  revalidatePath("/app/finanzas");
  return { success: true, source };
}

/**
 * Create category
 */
export async function createCategory(
  name: string,
  kind: "INCOME" | "EXPENSE" | "TRANSFER"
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
    .select("org_id")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.org_id) {
    return { error: "No perteneces a una organización" };
  }

  const { data: category, error } = await supabase
    .from("categories")
    .insert({
      org_id: profile.org_id,
      user_id: user.id,
      name,
      kind,
      is_default: false,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // Award points
  await awardPoints(user.id, profile.org_id, "CATEGORY_CREATED", "categories", category.id);

  revalidatePath("/app/finanzas/categorias");
  return { success: true, category };
}
