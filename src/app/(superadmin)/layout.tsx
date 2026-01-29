import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";

export default async function SuperAdminLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  if (user.role !== "SUPER_ADMIN") {
    redirect("/app");
  }

  return <div className="min-h-screen">{children}</div>;
}
