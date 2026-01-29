import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { canAccessApp } from "@/lib/auth-helpers";

export default async function OrgLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  if (user.role !== "ORG_ADMIN" && user.role !== "SUPER_ADMIN") {
    redirect("/app");
  }

  const canAccess = await canAccessApp();
  if (!canAccess) {
    redirect("/subscription-required");
  }

  return <div className="min-h-screen">{children}</div>;
}
