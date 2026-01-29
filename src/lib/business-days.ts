/**
 * Calcula días hábiles (lunes a viernes) desde startDate hasta today
 * @param startDate Fecha de inicio
 * @param today Fecha actual (default: hoy)
 * @returns Número de días hábiles transcurridos
 */
export function businessDaysSince(
  startDate: Date,
  today: Date = new Date()
): number {
  let count = 0;
  const current = new Date(startDate);
  current.setHours(0, 0, 0, 0);
  const end = new Date(today);
  end.setHours(0, 0, 0, 0);

  while (current <= end) {
    const dayOfWeek = current.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      // Lunes (1) a Viernes (5)
      count++;
    }
    current.setDate(current.getDate() + 1);
  }

  return count;
}

/**
 * Calcula el día máximo desbloqueado del curso (1-23)
 * @param startDate Fecha de inicio del usuario
 * @param today Fecha actual (default: hoy)
 * @returns Día máximo desbloqueado (1-23)
 */
export function getUnlockedDay(
  startDate: Date | string | null,
  today: Date = new Date()
): number {
  if (!startDate) return 1;
  const start = typeof startDate === "string" ? new Date(startDate) : startDate;
  const days = businessDaysSince(start, today);
  return Math.min(23, days + 1); // +1 porque el día 1 se desbloquea inmediatamente
}

/**
 * Calcula el próximo día hábil desde una fecha
 * @param date Fecha de referencia
 * @returns Próximo día hábil
 */
export function getNextBusinessDay(date: Date = new Date()): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + 1);
  while (next.getDay() === 0 || next.getDay() === 6) {
    next.setDate(next.getDate() + 1);
  }
  return next;
}
