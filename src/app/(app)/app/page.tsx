import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { createClient } from "@/lib/supabase/server";
import { getUnlockedDay } from "@/lib/business-days";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookOpen, Wallet, Trophy } from "lucide-react";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const supabase = await createClient();

  // Get user progress
  const { data: progress } = await supabase
    .from("user_lesson_progress")
    .select("day, completed_at")
    .eq("user_id", user.id);

  const completedLessons = progress?.filter((p) => p.completed_at) || [];
  const progressPercent = Math.round((completedLessons.length / 23) * 100);

  // Get points
  const { data: pointsData } = await supabase
    .from("points_totals")
    .select("total_points")
    .eq("user_id", user.id)
    .eq("org_id", user.org_id)
    .single();

  const totalPoints = pointsData?.total_points || 0;

  // Get unlocked day
  const unlockedDay = getUnlockedDay(user.start_date);

  return (
    <div className="space-y-6 p-4">
      <div>
        <h1 className="text-2xl font-bold">Bienvenido, {user.full_name || "Usuario"}</h1>
        <p className="text-muted-foreground">Tu progreso y resumen</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Progreso del Curso</CardTitle>
            <CardDescription>{completedLessons.length} de 23 días completados</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progreso</span>
                <span>{progressPercent}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Día desbloqueado: {unlockedDay} de 23
              </p>
              <Button asChild className="mt-4 w-full">
                <Link href="/app/curso">Ver Curso</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Puntos</CardTitle>
            <CardDescription>Tu puntuación total</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-3xl font-bold">{totalPoints.toLocaleString()}</div>
              <Button asChild variant="outline" className="w-full">
                <Link href="/app/leaderboard">Ver Ranking</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Curso
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/app/curso">Continuar Curso</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Finanzas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/app/finanzas">Gestionar Finanzas</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Ranking
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/app/leaderboard">Ver Ranking</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
