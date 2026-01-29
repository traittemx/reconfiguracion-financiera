-- Seed: Lessons (23 días)
INSERT INTO lessons (day, title, summary, mission, content) VALUES
(1, 'Día 1: Bienvenida', 'Introducción al curso', 'Completa tu perfil', '{"sections": [{"title": "Bienvenida", "content": "Bienvenido al curso de reprogramación financiera..."}]}'),
(2, 'Día 2: Conoce tu situación actual', 'Análisis de tu situación financiera', 'Registra tus cuentas principales', '{"sections": [{"title": "Situación actual", "content": "Es importante conocer tu punto de partida..."}]}'),
(3, 'Día 3: Identifica tus gastos', 'Clasificación de gastos', 'Registra al menos 5 gastos del mes', '{"sections": [{"title": "Gastos", "content": "Los gastos se clasifican en..."}]}'),
(4, 'Día 4: Identifica tus ingresos', 'Fuentes de ingresos', 'Registra todas tus fuentes de ingreso', '{"sections": [{"title": "Ingresos", "content": "Identifica todas tus fuentes..."}]}'),
(5, 'Día 5: Presupuesto básico', 'Crear tu primer presupuesto', 'Crea un presupuesto mensual', '{"sections": [{"title": "Presupuesto", "content": "Un presupuesto te ayuda a..."}]}'),
(6, 'Día 6: Ahorro de emergencia', 'Fondo de emergencia', 'Calcula tu fondo de emergencia ideal', '{"sections": [{"title": "Fondo de emergencia", "content": "Un fondo de emergencia es..."}]}'),
(7, 'Día 7: Revisión semanal', 'Primera revisión', 'Revisa tu progreso de la semana', '{"sections": [{"title": "Revisión", "content": "Es importante revisar regularmente..."}]}'),
(8, 'Día 8: Deudas y créditos', 'Manejo de deudas', 'Registra todas tus deudas', '{"sections": [{"title": "Deudas", "content": "Las deudas pueden ser..."}]}'),
(9, 'Día 9: Plan de pago', 'Estrategias de pago', 'Crea un plan de pago para tus deudas', '{"sections": [{"title": "Plan de pago", "content": "Existen diferentes estrategias..."}]}'),
(10, 'Día 10: Gastos hormiga', 'Identifica gastos pequeños', 'Identifica y reduce 3 gastos hormiga', '{"sections": [{"title": "Gastos hormiga", "content": "Los gastos pequeños suman..."}]}'),
(11, 'Día 11: Ingresos adicionales', 'Fuentes extra de ingreso', 'Crea una nueva fuente de ingreso', '{"sections": [{"title": "Ingresos adicionales", "content": "Las fuentes adicionales..."}]}'),
(12, 'Día 12: Inversiones básicas', 'Introducción a inversiones', 'Investiga opciones de inversión', '{"sections": [{"title": "Inversiones", "content": "Las inversiones permiten..."}]}'),
(13, 'Día 13: Metas financieras', 'Define tus metas', 'Establece 3 metas financieras', '{"sections": [{"title": "Metas", "content": "Las metas financieras..."}]}'),
(14, 'Día 14: Revisión quincenal', 'Segunda revisión', 'Revisa tu progreso quincenal', '{"sections": [{"title": "Revisión", "content": "Continúa revisando..."}]}'),
(15, 'Día 15: Automatización', 'Automatiza tus finanzas', 'Configura pagos automáticos', '{"sections": [{"title": "Automatización", "content": "Automatizar te ayuda..."}]}'),
(16, 'Día 16: Seguros', 'Protección financiera', 'Revisa tus seguros actuales', '{"sections": [{"title": "Seguros", "content": "Los seguros protegen..."}]}'),
(17, 'Día 17: Retiro y futuro', 'Planificación de retiro', 'Calcula tu necesidad de retiro', '{"sections": [{"title": "Retiro", "content": "Es importante planear..."}]}'),
(18, 'Día 18: Impuestos', 'Optimización fiscal', 'Organiza tus documentos fiscales', '{"sections": [{"title": "Impuestos", "content": "La organización fiscal..."}]}'),
(19, 'Día 19: Educación financiera', 'Continúa aprendiendo', 'Lee un artículo financiero', '{"sections": [{"title": "Educación", "content": "La educación continua..."}]}'),
(20, 'Día 20: Revisión mensual', 'Tercera revisión', 'Revisa tu progreso mensual', '{"sections": [{"title": "Revisión", "content": "Revisa todo tu progreso..."}]}'),
(21, 'Día 21: Consolidación', 'Consolida lo aprendido', 'Crea un resumen de tu progreso', '{"sections": [{"title": "Consolidación", "content": "Consolida todo lo aprendido..."}]}'),
(22, 'Día 22: Plan a largo plazo', 'Planificación a futuro', 'Crea un plan a 5 años', '{"sections": [{"title": "Largo plazo", "content": "La planificación a largo plazo..."}]}'),
(23, 'Día 23: Celebración y compromiso', '¡Felicidades!', 'Comparte tu logro', '{"sections": [{"title": "Celebración", "content": "¡Felicidades por completar el curso!..."}]}');

-- Seed: Points Rules
INSERT INTO points_rules (key, points, is_active) VALUES
('TX_EXPENSE_CREATED', 2, true),
('TX_INCOME_CREATED', 3, true),
('ACCOUNT_CREATED', 5, true),
('CATEGORY_CREATED', 3, true),
('BUDGET_CREATED', 10, true),
('INCOME_SOURCE_CREATED', 5, true),
('LESSON_COMPLETED', 10, true),
('MISSION_COMPLETED', 5, true),
('WEEKLY_STREAK', 20, true);

-- Seed: Default categories (will be created per user on onboarding)
-- These are templates that will be copied for each user
-- Note: We'll create these via server action on user signup/onboarding

-- Seed: Badges (optional MVP)
INSERT INTO badges (key, name, description) VALUES
('FIRST_TRANSACTION', 'Primera Transacción', 'Registra tu primera transacción'),
('FIRST_BUDGET', 'Presupuestista', 'Crea tu primer presupuesto'),
('COURSE_COMPLETE', 'Graduado', 'Completa el curso de 23 días'),
('WEEKLY_STREAK', 'Racha Semanal', '5 días hábiles seguidos'),
('TRANSACTION_MASTER', 'Maestro de Transacciones', 'Registra 50 transacciones'),
('BUDGET_MASTER', 'Maestro de Presupuestos', 'Crea 12 presupuestos');
