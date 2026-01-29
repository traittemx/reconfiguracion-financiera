"use client";

import { useState, useEffect } from "react";
import { createCategory } from "@/app/actions/finances";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus } from "lucide-react";

export default function CategoriasPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    kind: "EXPENSE" as "INCOME" | "EXPENSE" | "TRANSFER",
  });

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    const supabase = createClient();
    const { data } = await supabase.from("categories").select("*").order("kind", { ascending: true });
    setCategories(data || []);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const result = await createCategory(formData.name, formData.kind);

    if (result?.error) {
      alert(result.error);
    } else {
      setDialogOpen(false);
      setFormData({ name: "", kind: "EXPENSE" });
      loadCategories();
    }
    setLoading(false);
  }

  const grouped = categories.reduce((acc, cat) => {
    if (!acc[cat.kind]) acc[cat.kind] = [];
    acc[cat.kind].push(cat);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Categorías</h1>
          <p className="text-muted-foreground">Gestiona tus categorías</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Categoría
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nueva Categoría</DialogTitle>
              <DialogDescription>Agrega una nueva categoría personalizada</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="kind">Tipo</Label>
                <Select
                  id="kind"
                  value={formData.kind}
                  onChange={(e) => setFormData({ ...formData, kind: e.target.value as any })}
                  required
                >
                  <option value="EXPENSE">Gasto</option>
                  <option value="INCOME">Ingreso</option>
                  <option value="TRANSFER">Transferencia</option>
                </Select>
              </div>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Guardando..." : "Guardar"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {["EXPENSE", "INCOME", "TRANSFER"].map((kind) => (
          <Card key={kind}>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead colSpan={2}>
                      {kind === "EXPENSE" ? "Gastos" : kind === "INCOME" ? "Ingresos" : "Transferencias"}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {grouped[kind]?.map((cat) => (
                    <TableRow key={cat.id}>
                      <TableCell className="font-medium">{cat.name}</TableCell>
                      <TableCell className="text-right">
                        {cat.is_default && (
                          <span className="text-xs text-muted-foreground">Por defecto</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!grouped[kind] || grouped[kind].length === 0) && (
                    <TableRow>
                      <TableCell colSpan={2} className="text-center text-muted-foreground">
                        No hay categorías
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
