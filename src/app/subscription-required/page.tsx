import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function SubscriptionRequiredPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Suscripción Requerida</CardTitle>
          <CardDescription>
            Tu organización necesita una suscripción activa para acceder a la aplicación.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-muted-foreground">
            Contacta a tu administrador de organización o al super administrador para activar tu
            suscripción.
          </p>
          <Button asChild>
            <Link href="/auth">Volver al inicio</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
