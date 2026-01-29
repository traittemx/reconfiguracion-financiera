"use client";

import { useState, useEffect } from "react";
import { createInvite } from "@/app/actions/org";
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus } from "lucide-react";

export default function EmpleadosPage() {
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    role: "EMPLOYEE" as "ORG_ADMIN" | "EMPLOYEE",
  });

  useEffect(() => {
    loadMembers();
  }, []);

  async function loadMembers() {
    const supabase = createClient();
    const { data } = await supabase
      .from("org_members")
      .select("*, profiles(full_name, email)")
      .order("created_at", { ascending: false });
    setMembers(data || []);
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const result = await createInvite(formData.email, formData.role);

    if (result?.error) {
      alert(result.error);
    } else {
      alert(`Invitación enviada. Link: ${result.inviteUrl}`);
      setDialogOpen(false);
      setFormData({ email: "", role: "EMPLOYEE" });
    }
    setLoading(false);
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Empleados</h1>
          <p className="text-muted-foreground">Gestiona los miembros de tu organización</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Invitar Empleado
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invitar Empleado</DialogTitle>
              <DialogDescription>Envía una invitación por email</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleInvite} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Rol</Label>
                <Select
                  id="role"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                  required
                >
                  <option value="EMPLOYEE">Empleado</option>
                  <option value="ORG_ADMIN">Administrador</option>
                </Select>
              </div>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Enviando..." : "Enviar Invitación"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => {
                const profile = member.profiles as { full_name: string | null; email: string } | null;
                return (
                  <TableRow key={member.user_id}>
                    <TableCell className="font-medium">{profile?.full_name || "Sin nombre"}</TableCell>
                    <TableCell>{profile?.email || "-"}</TableCell>
                    <TableCell>
                      {member.role_in_org === "ORG_ADMIN" ? "Administrador" : "Empleado"}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`rounded px-2 py-1 text-xs ${
                          member.status === "active"
                            ? "bg-green-500/20 text-green-500"
                            : "bg-red-500/20 text-red-500"
                        }`}
                      >
                        {member.status === "active" ? "Activo" : "Desactivado"}
                      </span>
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
