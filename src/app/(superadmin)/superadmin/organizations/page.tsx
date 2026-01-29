"use client";

import { useState, useEffect } from "react";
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
import { Settings } from "lucide-react";

export default function OrganizationsPage() {
  const [orgs, setOrgs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  const [formData, setFormData] = useState({
    status: "trial" as "trial" | "active" | "past_due" | "canceled",
    seats_total: "10",
    period_end: "",
  });

  useEffect(() => {
    loadOrgs();
  }, []);

  async function loadOrgs() {
    const supabase = createClient();
    const { data } = await supabase
      .from("organizations")
      .select("*, org_subscriptions(*)")
      .order("created_at", { ascending: false });
    setOrgs(data || []);
  }

  function openEditDialog(org: any) {
    const sub = org.org_subscriptions?.[0];
    setSelectedOrg(org);
    setFormData({
      status: sub?.status || "trial",
      seats_total: String(sub?.seats_total || 10),
      period_end: sub?.period_end || "",
    });
    setDialogOpen(true);
  }

  async function handleUpdate() {
    if (!selectedOrg) return;
    setLoading(true);

    const { updateOrgSubscription } = await import("@/app/actions/superadmin");
    const result = await updateOrgSubscription(
      selectedOrg.id,
      formData.status,
      parseInt(formData.seats_total),
      formData.period_end
    );

    if (result?.error) {
      alert(result.error);
    } else {
      setDialogOpen(false);
      setSelectedOrg(null);
      loadOrgs();
    }
    setLoading(false);
  }

  return (
    <div className="space-y-4 p-4">
      <div>
        <h1 className="text-2xl font-bold">Organizaciones</h1>
        <p className="text-muted-foreground">Gestiona las suscripciones</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Asientos</TableHead>
                <TableHead>Periodo</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orgs.map((org) => {
                const sub = org.org_subscriptions?.[0];
                return (
                  <TableRow key={org.id}>
                    <TableCell className="font-medium">{org.name}</TableCell>
                    <TableCell>
                      <span
                        className={`rounded px-2 py-1 text-xs ${
                          sub?.status === "active"
                            ? "bg-green-500/20 text-green-500"
                            : sub?.status === "trial"
                              ? "bg-blue-500/20 text-blue-500"
                              : "bg-red-500/20 text-red-500"
                        }`}
                      >
                        {sub?.status || "Sin suscripción"}
                      </span>
                    </TableCell>
                    <TableCell>
                      {sub?.seats_used || 0} / {sub?.seats_total || 0}
                    </TableCell>
                    <TableCell>
                      {sub?.period_end
                        ? new Date(sub.period_end).toLocaleDateString("es-MX")
                        : "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditDialog(org)}
                      >
                        <Settings className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Suscripción</DialogTitle>
            <DialogDescription>
              {selectedOrg?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="status">Estado</Label>
              <Select
                id="status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              >
                <option value="trial">Trial</option>
                <option value="active">Activa</option>
                <option value="past_due">Vencida</option>
                <option value="canceled">Cancelada</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="seats_total">Asientos Totales</Label>
              <Input
                id="seats_total"
                type="number"
                value={formData.seats_total}
                onChange={(e) => setFormData({ ...formData, seats_total: e.target.value })}
                min="1"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="period_end">Fin de Período</Label>
              <Input
                id="period_end"
                type="date"
                value={formData.period_end}
                onChange={(e) => setFormData({ ...formData, period_end: e.target.value })}
              />
            </div>
            <Button onClick={handleUpdate} disabled={loading} className="w-full">
              {loading ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
