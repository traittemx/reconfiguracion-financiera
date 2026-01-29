"use server";

import { createClient } from "@/lib/supabase/server";
import { awardPoints } from "@/lib/points";
import { revalidatePath } from "next/cache";

/**
 * Complete lesson
 */
export async function completeLesson(day: number, notes?: string) {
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

  // Check if already completed
  const { data: existing } = await supabase
    .from("user_lesson_progress")
    .select("completed_at")
    .eq("user_id", user.id)
    .eq("day", day)
    .single();

  if (existing?.completed_at) {
    return { error: "Lección ya completada" };
  }

  const now = new Date().toISOString();

  const { data: progress, error } = await supabase
    .from("user_lesson_progress")
    .upsert({
      user_id: user.id,
      org_id: profile.org_id,
      day,
      completed_at: now,
      notes: notes || null,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // Award points (idempotent via ref_table/ref_id)
  await awardPoints(
    user.id,
    profile.org_id,
    "LESSON_COMPLETED",
    "user_lesson_progress",
    `${user.id}-${day}`
  );

  revalidatePath("/app/curso");
  revalidatePath(`/app/dia/${day}`);
  return { success: true, progress };
}

/**
 * Complete mission
 */
export async function completeMission(day: number) {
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

  // Award points (idempotent)
  await awardPoints(
    user.id,
    profile.org_id,
    "MISSION_COMPLETED",
    "missions",
    `${user.id}-${day}`
  );

  revalidatePath("/app/dia/${day}");
  return { success: true };
}
