"use client";

import { useState, useEffect } from "react";
import { createTransaction } from "@/app/actions/finances";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";

export default function NuevaTransaccionPage() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    accountId: "",
    kind: "EXPENSE" as "INCOME" | "EXPENSE" | "TRANSFER",
    amount: "",
    occurredAt: new Date().toISOString().split("T")[0],
    categoryId: "",
    note: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("accounts")
      .select("*")
      .then(({ data }) => setAccounts(data || []));
    supabase
      .from("categories")
      .select("*")
      .then(({ data }) => setCategories(data || []));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await createTransaction(
      formData.accountId,
      formData.kind,
      parseFloat(formData.amount),
      new Date(formData.occurredAt).toISOString(),
      formData.categoryId || undefined,
      formData.note || undefined
    );

    if (result?.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/app/finanzas/transacciones");
    }
  }

  const filteredCategories = categories.filter(
    (cat) => cat.kind === formData.kind || formData.kind === "TRANSFER"
  );

  return (
    <div className="space-y-4 p-4">
      <div>
        <h1 className="text-2xl font-bold">Nueva Transacción</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detalles</CardTitle>
          <CardDescription>Registra un nuevo movimiento</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="kind">Tipo</Label>
              <Select
                id="kind"
                value={formData.kind}
                onChange={(e) =>
                  setFormData({ ...formData, kind: e.target.value as any, categoryId: "" })
                }
                required
              >
                <option value="EXPENSE">Gasto</option>
                <option value="INCOME">Ingreso</option>
                <option value="TRANSFER">Transferencia</option>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="accountId">Cuenta</Label>
              <Select
                id="accountId"
                value={formData.accountId}
                onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                required
              >
                <option value="">Selecciona una cuenta</option>
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.type})
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Monto</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                required
                min="0"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="occurredAt">Fecha</Label>
              <Input
                id="occurredAt"
                type="date"
                value={formData.occurredAt}
                onChange={(e) => setFormData({ ...formData, occurredAt: e.target.value })}
                required
              />
            </div>

            {formData.kind !== "TRANSFER" && (
              <div className="space-y-2">
                <Label htmlFor="categoryId">Categoría</Label>
                <Select
                  id="categoryId"
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                >
                  <option value="">Sin categoría</option>
                  {filteredCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="note">Nota</Label>
              <Textarea
                id="note"
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={loading}>
                {loading ? "Guardando..." : "Guardar"}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
