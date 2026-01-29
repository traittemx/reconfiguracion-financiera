import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AcceptInviteForm from "./accept-invite-form";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: invite } = await supabase
    .from("org_invites")
    .select("*, organizations(name)")
    .eq("token", token)
    .is("accepted_at", null)
    .single();

  if (!invite) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Invitación Inválida</h1>
          <p className="mt-2 text-muted-foreground">
            Esta invitación no existe o ya fue aceptada.
          </p>
        </div>
      </div>
    );
  }

  if (new Date(invite.expires_at) < new Date()) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Invitación Expirada</h1>
          <p className="mt-2 text-muted-foreground">
            Esta invitación ha expirado. Contacta a tu administrador.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Aceptar Invitación</h1>
          <p className="mt-2 text-muted-foreground">
            Has sido invitado a unirte a{" "}
            <span className="font-semibold">
              {(invite.organizations as { name: string }).name}
            </span>
          </p>
        </div>
        <AcceptInviteForm token={token} email={invite.email} />
      </div>
    </div>
  );
}
