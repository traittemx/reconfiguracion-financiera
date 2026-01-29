"use client";

import { useState, useEffect } from "react";
import { createBudget, createBudgetItem } from "@/app/actions/finances";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";

export default function PresupuestosPage() {
  const [budgets, setBudgets] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    month: new Date().toISOString().slice(0, 7),
    name: "",
  });

  useEffect(() => {
    loadBudgets();
    loadCategories();
  }, []);

  async function loadBudgets() {
    const supabase = createClient();
    const { data } = await supabase
      .from("budgets")
      .select("*, budget_items(*, categories(name))")
      .order("month", { ascending: false });
    setBudgets(data || []);
  }

  async function loadCategories() {
    const supabase = createClient();
    const { data } = await supabase
      .from("categories")
      .select("*")
      .eq("kind", "EXPENSE");
    setCategories(data || []);
  }

  async function handleCreateBudget(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const result = await createBudget(formData.month, formData.name || undefined);

    if (result?.error) {
      alert(result.error);
    } else {
      setDialogOpen(false);
      setFormData({ month: new Date().toISOString().slice(0, 7), name: "" });
      loadBudgets();
    }
    setLoading(false);
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Presupuestos</h1>
          <p className="text-muted-foreground">Gestiona tus presupuestos mensuales</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Presupuesto
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nuevo Presupuesto</DialogTitle>
              <DialogDescription>Crea un presupuesto mensual</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateBudget} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="month">Mes</Label>
                <Input
                  id="month"
                  type="month"
                  value={formData.month}
                  onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Nombre (opcional)</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Creando..." : "Crear Presupuesto"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {budgets.map((budget) => (
          <Card key={budget.id}>
            <CardHeader>
              <CardTitle>{budget.name || `Presupuesto ${budget.month}`}</CardTitle>
              <CardDescription>{budget.month}</CardDescription>
            </CardHeader>
            <CardContent>
              {budget.budget_items && budget.budget_items.length > 0 ? (
                <div className="space-y-2">
                  {budget.budget_items.map((item: any) => {
                    const category = item.categories as { name: string } | null;
                    return (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>{category?.name || "Sin categoría"}</span>
                        <span className="font-semibold">
                          ${Number(item.limit_amount).toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Sin categorías asignadas</p>
              )}
            </CardContent>
          </Card>
        ))}
        {budgets.length === 0 && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No hay presupuestos aún
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
