import { getCurrentUser } from "@/lib/auth-helpers";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus, Wallet, TrendingUp, TrendingDown, Target } from "lucide-react";

export default async function FinanzasPage() {
  const user = await getCurrentUser();
  if (!user || !user.org_id) redirect("/auth");

  const supabase = await createClient();

  // Get accounts summary
  const { data: accounts } = await supabase
    .from("accounts")
    .select("id, name, type, opening_balance, currency")
    .eq("user_id", user.id)
    .eq("org_id", user.org_id);

  // Get transactions summary (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { data: transactions } = await supabase
    .from("transactions")
    .select("kind, amount")
    .eq("user_id", user.id)
    .eq("org_id", user.org_id)
    .gte("occurred_at", thirtyDaysAgo.toISOString());

  const income = transactions?.filter((t) => t.kind === "INCOME").reduce((sum, t) => sum + Number(t.amount), 0) || 0;
  const expenses = transactions?.filter((t) => t.kind === "EXPENSE").reduce((sum, t) => sum + Number(t.amount), 0) || 0;
  const balance = income - expenses;

  // Get budgets count
  const { data: budgets } = await supabase
    .from("budgets")
    .select("id")
    .eq("user_id", user.id)
    .eq("org_id", user.org_id);

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Finanzas</h1>
          <p className="text-muted-foreground">Gestiona tu dinero</p>
        </div>
        <Button asChild>
          <Link href="/app/finanzas/transacciones/nueva">
            <Plus className="mr-2 h-4 w-4" />
            Nueva Transacción
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos (30 días)</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">
              ${income.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gastos (30 días)</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">
              ${expenses.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Balance</CardTitle>
            <Wallet className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${balance >= 0 ? "text-green-500" : "text-red-500"}`}>
              ${balance.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Cuentas
            </CardTitle>
            <CardDescription>
              {accounts?.length || 0} cuenta{accounts?.length !== 1 ? "s" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/app/finanzas/cuentas">Gestionar Cuentas</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Presupuestos
            </CardTitle>
            <CardDescription>
              {budgets?.length || 0} presupuesto{budgets?.length !== 1 ? "s" : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/app/finanzas/presupuestos">Gestionar Presupuestos</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Accesos Rápidos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button asChild variant="outline">
              <Link href="/app/finanzas/transacciones">Ver Transacciones</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/app/finanzas/categorias">Gestionar Categorías</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
