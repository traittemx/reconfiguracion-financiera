import { createClient } from "./supabase/server";

export type PointsEventKey =
  | "TX_EXPENSE_CREATED"
  | "TX_INCOME_CREATED"
  | "ACCOUNT_CREATED"
  | "CATEGORY_CREATED"
  | "BUDGET_CREATED"
  | "INCOME_SOURCE_CREATED"
  | "LESSON_COMPLETED"
  | "MISSION_COMPLETED"
  | "WEEKLY_STREAK";

/**
 * Otorga puntos a un usuario de forma idempotente
 * @param userId ID del usuario
 * @param orgId ID de la organización
 * @param eventKey Clave del evento
 * @param refTable Tabla de referencia (opcional)
 * @param refId ID de referencia (opcional)
 * @returns Resultado de la operación
 */
export async function awardPoints(
  userId: string,
  orgId: string,
  eventKey: PointsEventKey,
  refTable?: string,
  refId?: string
) {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("award_points", {
    p_user_id: userId,
    p_org_id: orgId,
    p_event_key: eventKey,
    p_ref_table: refTable || null,
    p_ref_id: refId || null,
  });

  if (error) {
    console.error("Error awarding points:", error);
    return { success: false, error };
  }

  return { success: true, data };
}
