import { getCurrentUser } from "@/lib/auth-helpers";
import { signOut } from "@/app/actions/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export default async function PerfilPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const supabase = await createClient();

  const { data: org } = user.org_id
    ? await supabase.from("organizations").select("name").eq("id", user.org_id).single()
    : { data: null };

  const { data: pointsData } = await supabase
    .from("points_totals")
    .select("total_points")
    .eq("user_id", user.id)
    .eq("org_id", user.org_id)
    .single();

  return (
    <div className="space-y-4 p-4">
      <div>
        <h1 className="text-2xl font-bold">Perfil</h1>
        <p className="text-muted-foreground">Tu información personal</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información Personal</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground">Nombre</p>
            <p className="font-semibold">{user.full_name || "Sin nombre"}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Rol</p>
            <p className="font-semibold">
              {user.role === "SUPER_ADMIN"
                ? "Super Administrador"
                : user.role === "ORG_ADMIN"
                  ? "Administrador de Empresa"
                  : "Empleado"}
            </p>
          </div>
          {org && (
            <div>
              <p className="text-sm text-muted-foreground">Organización</p>
              <p className="font-semibold">{(org as { name: string }).name}</p>
            </div>
          )}
          {user.start_date && (
            <div>
              <p className="text-sm text-muted-foreground">Fecha de Inicio</p>
              <p className="font-semibold">
                {new Date(user.start_date).toLocaleDateString("es-MX")}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Estadísticas</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <p className="text-sm text-muted-foreground">Puntos Totales</p>
            <p className="text-2xl font-bold">{pointsData?.total_points || 0}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Acciones</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={signOut}>
            <Button type="submit" variant="destructive" className="w-full">
              Cerrar Sesión
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
