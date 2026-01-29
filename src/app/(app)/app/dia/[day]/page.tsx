import { getCurrentUser } from "@/lib/auth-helpers";
import { createClient } from "@/lib/supabase/server";
import { getUnlockedDay, getNextBusinessDay } from "@/lib/business-days";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import LessonContent from "./lesson-content";
import { Lock } from "lucide-react";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ day: string }>;
}) {
  const { day } = await params;
  const dayNum = parseInt(day, 10);

  if (isNaN(dayNum) || dayNum < 1 || dayNum > 23) {
    redirect("/app/curso");
  }

  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const supabase = await createClient();

  const { data: lesson } = await supabase
    .from("lessons")
    .select("*")
    .eq("day", dayNum)
    .single();

  if (!lesson) {
    redirect("/app/curso");
  }

  const unlockedDay = getUnlockedDay(user.start_date);

  if (dayNum > unlockedDay) {
    const nextDay = getNextBusinessDay();
    return (
      <div className="space-y-4 p-4">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              <CardTitle>Lección Bloqueada</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Esta lección se desbloqueará el próximo día hábil.
            </CardDescription>
            <p className="mt-2 text-sm text-muted-foreground">
              Próximo desbloqueo: {nextDay.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })}
            </p>
            <Button asChild className="mt-4">
              <a href="/app/curso">Volver al Curso</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { data: progress } = await supabase
    .from("user_lesson_progress")
    .select("*")
    .eq("user_id", user.id)
    .eq("day", dayNum)
    .single();

  return <LessonContent lesson={lesson} progress={progress} />;
}
