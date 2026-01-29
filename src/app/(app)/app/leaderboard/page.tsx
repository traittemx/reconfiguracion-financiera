import { getCurrentUser } from "@/lib/auth-helpers";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trophy, Medal, Award } from "lucide-react";

export default async function LeaderboardPage() {
  const user = await getCurrentUser();
  if (!user || !user.org_id) redirect("/auth");

  const supabase = await createClient();

  const { data: leaderboard } = await supabase
    .from("points_totals")
    .select("user_id, total_points, profiles(full_name)")
    .eq("org_id", user.org_id)
    .order("total_points", { ascending: false })
    .limit(20);

  const currentUserRank =
    leaderboard?.findIndex((entry) => entry.user_id === user.id) ?? -1;

  const getRankIcon = (rank: number) => {
    if (rank === 0) return <Trophy className="h-5 w-5 text-yellow-500" />;
    if (rank === 1) return <Medal className="h-5 w-5 text-gray-400" />;
    if (rank === 2) return <Award className="h-5 w-5 text-amber-600" />;
    return null;
  };

  return (
    <div className="space-y-4 p-4">
      <div>
        <h1 className="text-2xl font-bold">Ranking Interno</h1>
        <p className="text-muted-foreground">Competencia amistosa dentro de tu empresa</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top 20</CardTitle>
          <CardDescription>
            {currentUserRank >= 0
              ? `Tu posición: #${currentUserRank + 1}`
              : "No estás en el ranking aún"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Usuario</TableHead>
                <TableHead className="text-right">Puntos</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaderboard?.map((entry, idx) => {
                const profile = entry.profiles as { full_name: string | null } | null;
                const isCurrentUser = entry.user_id === user.id;
                return (
                  <TableRow
                    key={entry.user_id}
                    className={isCurrentUser ? "bg-primary/10" : ""}
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{idx + 1}</span>
                        {getRankIcon(idx)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {profile?.full_name || "Usuario"}
                        {isCurrentUser && (
                          <span className="text-xs text-muted-foreground">(Tú)</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {entry.total_points.toLocaleString()}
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
