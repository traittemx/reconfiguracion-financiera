import { redirect } from "next/navigation";
import { canAccessApp } from "@/lib/auth-helpers";
import AppLayout from "@/components/app-layout";

export default async function AppLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const canAccess = await canAccessApp();

  if (!canAccess) {
    redirect("/subscription-required");
  }

  return <AppLayout>{children}</AppLayout>;
}
