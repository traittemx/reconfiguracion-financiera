# Guía de Configuración

## Pasos para poner en producción

### 1. Configurar Supabase

1. Crea un proyecto en [Supabase](https://supabase.com)
2. Obtén las credenciales:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. Ejecutar Migraciones

Ejecuta las migraciones SQL en el orden correcto:

1. `supabase/migrations/0001_init.sql` - Esquema completo con RLS
2. `supabase/migrations/0002_seed.sql` - Datos iniciales (lecciones y reglas de puntos)

Puedes ejecutarlas desde:
- Supabase Dashboard > SQL Editor
- O usando Supabase CLI: `supabase db push`

### 3. Crear Super Admin

Después de crear tu primer usuario, ejecuta en Supabase SQL Editor:

```sql
UPDATE profiles 
SET role = 'SUPER_ADMIN' 
WHERE id = 'tu_user_id_aqui';
```

### 4. Configurar Variables de Entorno

Crea `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key
NEXT_PUBLIC_APP_URL=https://tu-dominio.vercel.app
```

### 5. Reemplazar Iconos PWA

Los iconos en `public/icons/` son placeholders. Reemplázalos con:
- `icon-192.png` (192x192px)
- `icon-512.png` (512x512px)

### 6. Instalar Dependencias y Ejecutar

```bash
npm install
npm run dev
```

### 7. Desplegar en Vercel

1. Conecta tu repositorio a Vercel
2. Configura las variables de entorno en Vercel
3. Deploy automático

## Flujo de Prueba

1. **Registrar Empresa**: Ve a `/signup` y crea una organización
2. **Invitar Empleado**: Como Org Admin, ve a `/org/empleados` e invita por email
3. **Aceptar Invitación**: El empleado acepta en `/invite/[token]`
4. **Gestionar Suscripción**: Como Super Admin, ve a `/superadmin/organizations` para activar/cancelar

## Notas Importantes

- Las reglas de puntos se pueden ajustar desde la tabla `points_rules` sin redeploy
- El sistema de suscripciones es completamente manual (sin pasarela de pago)
- Los datos financieros son privados: Org Admin NO puede ver montos/transacciones de empleados
- El curso se desbloquea solo días hábiles (lunes a viernes)
