import { createClient } from "./supabase/server";

export type UserRole = "SUPER_ADMIN" | "ORG_ADMIN" | "EMPLOYEE";

export interface UserProfile {
  id: string;
  full_name: string | null;
  org_id: string | null;
  role: UserRole;
  start_date: string | null;
}

export interface OrgSubscription {
  org_id: string;
  status: "trial" | "active" | "past_due" | "canceled";
  seats_total: number;
  seats_used: number;
  period_start: string;
  period_end: string;
}

/**
 * Get current user profile
 */
export async function getCurrentUser(): Promise<UserProfile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return profile;
}

/**
 * Get user's organization subscription
 */
export async function getOrgSubscription(
  orgId: string
): Promise<OrgSubscription | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("org_subscriptions")
    .select("*")
    .eq("org_id", orgId)
    .single();

  return data;
}

/**
 * Check if user has active subscription (trial or active)
 */
export async function hasActiveSubscription(
  orgId: string | null
): Promise<boolean> {
  if (!orgId) return false;

  const subscription = await getOrgSubscription(orgId);
  if (!subscription) return false;

  if (subscription.status === "active") return true;

  if (subscription.status === "trial") {
    const today = new Date();
    const periodEnd = new Date(subscription.period_end);
    return today <= periodEnd;
  }

  return false;
}

/**
 * Check if user can access app (has active subscription or is super admin)
 */
export async function canAccessApp(): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;

  if (user.role === "SUPER_ADMIN") return true;

  if (!user.org_id) return false;

  return hasActiveSubscription(user.org_id);
}
