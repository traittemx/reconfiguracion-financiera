import { getCurrentUser } from "@/lib/auth-helpers";
import { createClient } from "@/lib/supabase/server";
import { getUnlockedDay } from "@/lib/business-days";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

export default async function CursoPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const supabase = await createClient();

  const { data: lessons } = await supabase
    .from("lessons")
    .select("*")
    .order("day", { ascending: true });

  const { data: progress } = await supabase
    .from("user_lesson_progress")
    .select("day, completed_at")
    .eq("user_id", user.id);

  const progressMap = new Map(progress?.map((p) => [p.day, p.completed_at !== null]) || []);

  const unlockedDay = getUnlockedDay(user.start_date);

  return (
    <div className="space-y-4 p-4">
      <div>
        <h1 className="text-2xl font-bold">Curso de 23 Días</h1>
        <p className="text-muted-foreground">Progreso: {progress?.filter((p) => p.completed_at).length || 0} de 23</p>
      </div>

      <div className="grid gap-3">
        {lessons?.map((lesson) => {
          const isUnlocked = lesson.day <= unlockedDay;
          const isCompleted = progressMap.get(lesson.day);

          return (
            <Link key={lesson.day} href={`/app/dia/${lesson.day}`}>
              <Card
                className={cn(
                  "transition-all",
                  isUnlocked ? "hover:bg-accent" : "opacity-60",
                  isCompleted && "border-primary"
                )}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-full",
                          isCompleted
                            ? "bg-primary text-primary-foreground"
                            : isUnlocked
                              ? "bg-secondary"
                              : "bg-muted"
                        )}
                      >
                        {isCompleted ? (
                          <Check className="h-5 w-5" />
                        ) : (
                          <span className="font-semibold">{lesson.day}</span>
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{lesson.title}</CardTitle>
                        {lesson.summary && (
                          <CardDescription className="mt-1">{lesson.summary}</CardDescription>
                        )}
                      </div>
                    </div>
                    {!isUnlocked && <Lock className="h-5 w-5 text-muted-foreground" />}
                  </div>
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
