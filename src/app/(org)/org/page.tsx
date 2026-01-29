import { getCurrentUser } from "@/lib/auth-helpers";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Users, BookOpen, Trophy } from "lucide-react";

export default async function OrgDashboardPage() {
  const user = await getCurrentUser();
  if (!user || !user.org_id) redirect("/auth");

  if (user.role !== "ORG_ADMIN" && user.role !== "SUPER_ADMIN") {
    redirect("/app");
  }

  const supabase = await createClient();

  const { data: org } = await supabase
    .from("organizations")
    .select("name")
    .eq("id", user.org_id)
    .single();

  const { data: members } = await supabase
    .from("org_members")
    .select("user_id, profiles(full_name)")
    .eq("org_id", user.org_id)
    .eq("status", "active");

  const { data: subscription } = await supabase
    .from("org_subscriptions")
    .select("seats_total, seats_used, status")
    .eq("org_id", user.org_id)
    .single();

  return (
    <div className="space-y-6 p-4">
      <div>
        <h1 className="text-2xl font-bold">Panel de Empresa</h1>
        <p className="text-muted-foreground">{(org as { name: string })?.name}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Empleados
            </CardTitle>
            <CardDescription>
              {members?.length || 0} empleado{members?.length !== 1 ? "s" : ""} activo{members?.length !== 1 ? "s" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/org/empleados">Gestionar Empleados</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Progreso del Curso
            </CardTitle>
            <CardDescription>Progreso de los empleados</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/org/progreso">Ver Progreso</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Ranking
            </CardTitle>
            <CardDescription>Leaderboard interno</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/org/leaderboard">Ver Ranking</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {subscription && (
        <Card>
          <CardHeader>
            <CardTitle>Suscripción</CardTitle>
            <CardDescription>Estado de la suscripción</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Estado:</span>
              <span className="font-semibold">{subscription.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Asientos:</span>
              <span className="font-semibold">
                {subscription.seats_used} / {subscription.seats_total}
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
