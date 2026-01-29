import { getCurrentUser } from "@/lib/auth-helpers";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Building2 } from "lucide-react";

export default async function SuperAdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  if (user.role !== "SUPER_ADMIN") {
    redirect("/app");
  }

  const supabase = await createClient();

  const { data: orgs } = await supabase.from("organizations").select("id").limit(1);
  const orgCount = orgs?.length || 0;

  return (
    <div className="space-y-6 p-4">
      <div>
        <h1 className="text-2xl font-bold">Super Administrador</h1>
        <p className="text-muted-foreground">Panel de control</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Organizaciones
            </CardTitle>
            <CardDescription>{orgCount} organizaciones registradas</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/superadmin/organizations">Gestionar Organizaciones</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
