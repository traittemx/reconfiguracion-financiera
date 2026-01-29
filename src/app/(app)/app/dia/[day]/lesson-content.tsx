"use client";

import { useState } from "react";
import { completeLesson } from "@/app/actions/course";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Check } from "lucide-react";
import Link from "next/link";

interface LessonContentProps {
  lesson: {
    day: number;
    title: string;
    summary: string | null;
    mission: string | null;
    content: any;
  };
  progress: {
    completed_at: string | null;
    notes: string | null;
  } | null;
}

export default function LessonContent({ lesson, progress }: LessonContentProps) {
  const [notes, setNotes] = useState(progress?.notes || "");
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(!!progress?.completed_at);

  async function handleComplete() {
    setLoading(true);
    const result = await completeLesson(lesson.day, notes);
    if (result?.success) {
      setCompleted(true);
    }
    setLoading(false);
  }

  return (
    <div className="space-y-4 p-4">
      <div>
        <h1 className="text-2xl font-bold">Día {lesson.day}: {lesson.title}</h1>
        {lesson.summary && (
          <p className="mt-2 text-muted-foreground">{lesson.summary}</p>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contenido</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm dark:prose-invert max-w-none">
            {lesson.content?.sections?.map((section: any, idx: number) => (
              <div key={idx} className="mb-4">
                <h3 className="font-semibold">{section.title}</h3>
                <p className="text-muted-foreground">{section.content}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {lesson.mission && (
        <Card>
          <CardHeader>
            <CardTitle>Misión del Día</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{lesson.mission}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Notas</CardTitle>
          <CardDescription>Guarda tus notas sobre esta lección</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="notes">Mis Notas</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Escribe tus notas aquí..."
              rows={6}
            />
          </div>
        </CardContent>
      </Card>

      {!completed && (
        <div className="flex gap-2">
          <Button onClick={handleComplete} disabled={loading} className="flex-1">
            {loading ? "Completando..." : "Completar Lección"}
          </Button>
          <Button asChild variant="outline">
            <Link href="/app/curso">Volver</Link>
          </Button>
        </div>
      )}

      {completed && (
        <Card className="border-primary">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-primary">
              <Check className="h-5 w-5" />
              <span className="font-semibold">Lección Completada</span>
            </div>
            <Button asChild className="mt-4">
              <Link href="/app/curso">Continuar con el Curso</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
