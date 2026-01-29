# Reprogramación Financiera

App B2B de finanzas personales y curso de 23 días para empresas.

## Características

- **Multi-tenant**: Sistema de organizaciones con roles (Super Admin, Org Admin, Empleado)
- **Curso de 23 días**: Desbloqueo progresivo solo días hábiles (lunes a viernes)
- **Finanzas personales**: Gestión de cuentas, transacciones, presupuestos y categorías
- **Gamificación**: Sistema de puntos y leaderboard interno por organización
- **PWA**: Instalable como app nativa
- **Seguridad**: RLS estricta en Supabase, privacidad de datos financieros

## Stack Tecnológico

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS v4** + shadcn/ui
- **Framer Motion** (transiciones)
- **Supabase** (Auth + Postgres + RLS)
- **PWA** (next-pwa)

## Configuración

1. Instala dependencias:
```bash
npm install
```

2. Configura variables de entorno:
```bash
cp .env.example .env.local
```

Edita `.env.local` con tus credenciales de Supabase:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_APP_URL` (URL de tu app para links de invitación)

3. Ejecuta las migraciones de Supabase:
```bash
# Usa Supabase CLI o ejecuta las migraciones manualmente en el dashboard
supabase db push
```

Las migraciones están en `supabase/migrations/`:
- `0001_init.sql`: Esquema completo con RLS
- `0002_seed.sql`: Lecciones y reglas de puntos

4. Crea un usuario Super Admin:
```sql
-- En Supabase SQL Editor, ejecuta:
UPDATE profiles SET role = 'SUPER_ADMIN' WHERE id = 'tu_user_id';
```

5. Inicia el servidor de desarrollo:
```bash
npm run dev
```

## Estructura del Proyecto

```
src/
├── app/                    # Rutas Next.js
│   ├── (app)/             # Rutas protegidas de empleados
│   ├── (org)/             # Rutas de admin de organización
│   ├── (superadmin)/      # Rutas de super admin
│   ├── actions/            # Server actions
│   └── ...
├── components/            # Componentes React
│   ├── ui/                # Componentes shadcn/ui
│   └── ...
└── lib/                   # Utilidades
    ├── supabase/          # Clientes Supabase
    ├── auth-helpers.ts    # Helpers de autenticación
    ├── business-days.ts   # Lógica de días hábiles
    └── points.ts          # Sistema de puntos

supabase/
└── migrations/            # Migraciones SQL
```

## Flujos Principales

### Registro de Empresa
1. Admin empresa se registra en `/signup`
2. Se crea organización, usuario ORG_ADMIN y suscripción trial (14 días)
3. Se crean categorías por defecto

### Invitación de Empleados
1. Org Admin invita por email en `/org/empleados`
2. Empleado acepta invitación en `/invite/[token]`
3. Se crea cuenta y se asocia a la organización

### Curso
- Desbloqueo automático por días hábiles desde `start_date`
- Solo lunes a viernes cuentan
- Completar lección otorga puntos

### Finanzas
- Empleados gestionan sus propias finanzas
- Org Admin NO puede ver montos/transacciones (solo puntos y progreso)
- Privacidad garantizada por RLS

### Super Admin
- Gestiona suscripciones manualmente
- Activa/cancela organizaciones
- Ajusta asientos y períodos

## Despliegue en Vercel

1. Conecta tu repositorio a Vercel
2. Configura las variables de entorno
3. Deploy automático en cada push

## Notas

- Las reglas de puntos se pueden ajustar desde `points_rules` en Supabase sin redeploy
- El sistema de suscripciones es manual (sin pasarela de pago)
- Los datos financieros son privados por usuario (RLS estricta)
