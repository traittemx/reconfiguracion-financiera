import { getCurrentUser } from "@/lib/auth-helpers";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function ProgresoPage() {
  const user = await getCurrentUser();
  if (!user || !user.org_id) redirect("/auth");

  if (user.role !== "ORG_ADMIN" && user.role !== "SUPER_ADMIN") {
    redirect("/app");
  }

  const supabase = await createClient();

  // Get all org members
  const { data: members } = await supabase
    .from("org_members")
    .select("user_id, profiles(full_name)")
    .eq("org_id", user.org_id)
    .eq("status", "active");

  const memberIds = members?.map((m) => m.user_id) || [];

  // Get progress for all members
  const { data: progress } = await supabase
    .from("user_lesson_progress")
    .select("user_id, day, completed_at")
    .eq("org_id", user.org_id)
    .in("user_id", memberIds);

  // Calculate progress per user
  const progressMap = new Map<string, number>();
  memberIds.forEach((id) => {
    const userProgress = progress?.filter((p) => p.user_id === id && p.completed_at) || [];
    progressMap.set(id, userProgress.length);
  });

  return (
    <div className="space-y-4 p-4">
      <div>
        <h1 className="text-2xl font-bold">Progreso del Curso</h1>
        <p className="text-muted-foreground">Progreso de los empleados en el curso</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Progreso por Empleado</CardTitle>
          <CardDescription>Días completados de 23</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Empleado</TableHead>
                <TableHead>Días Completados</TableHead>
                <TableHead>Progreso</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members?.map((member) => {
                const profile = member.profiles as { full_name: string | null } | null;
                const completed = progressMap.get(member.user_id) || 0;
                const percent = Math.round((completed / 23) * 100);
                return (
                  <TableRow key={member.user_id}>
                    <TableCell className="font-medium">
                      {profile?.full_name || "Sin nombre"}
                    </TableCell>
                    <TableCell>{completed} / 23</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full bg-primary transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <span className="text-sm text-muted-foreground">{percent}%</span>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
