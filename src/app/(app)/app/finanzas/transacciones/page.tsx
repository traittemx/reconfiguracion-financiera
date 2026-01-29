import { getCurrentUser } from "@/lib/auth-helpers";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { Plus } from "lucide-react";
import { format } from "date-fns";

export default async function TransaccionesPage() {
  const user = await getCurrentUser();
  if (!user || !user.org_id) redirect("/auth");

  const supabase = await createClient();

  const { data: transactions } = await supabase
    .from("transactions")
    .select("id, kind, amount, occurred_at, note, accounts(name), categories(name)")
    .eq("user_id", user.id)
    .eq("org_id", user.org_id)
    .order("occurred_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Transacciones</h1>
          <p className="text-muted-foreground">Historial de movimientos</p>
        </div>
        <Button asChild>
          <Link href="/app/finanzas/transacciones/nueva">
            <Plus className="mr-2 h-4 w-4" />
            Nueva
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Cuenta</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead className="text-right">Monto</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions?.map((tx) => {
                const account = tx.accounts as { name: string } | null;
                const category = tx.categories as { name: string } | null;
                const isIncome = tx.kind === "INCOME";
                const isExpense = tx.kind === "EXPENSE";
                return (
                  <TableRow key={tx.id}>
                    <TableCell>
                      {format(new Date(tx.occurred_at), "dd MMM yyyy")}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`rounded px-2 py-1 text-xs ${
                          isIncome
                            ? "bg-green-500/20 text-green-500"
                            : isExpense
                              ? "bg-red-500/20 text-red-500"
                              : "bg-blue-500/20 text-blue-500"
                        }`}
                      >
                        {tx.kind === "INCOME" ? "Ingreso" : tx.kind === "EXPENSE" ? "Gasto" : "Transferencia"}
                      </span>
                    </TableCell>
                    <TableCell>{account?.name || "-"}</TableCell>
                    <TableCell>{category?.name || "-"}</TableCell>
                    <TableCell className={`text-right font-semibold ${isIncome ? "text-green-500" : isExpense ? "text-red-500" : ""}`}>
                      {isIncome ? "+" : isExpense ? "-" : ""}${Number(tx.amount).toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                    </TableCell>
                  </TableRow>
                );
              })}
              {(!transactions || transactions.length === 0) && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No hay transacciones aún
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
