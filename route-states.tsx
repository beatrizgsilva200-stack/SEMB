import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RoutePending() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center text-muted-foreground" role="status">
      <Loader2 className="size-6 animate-spin" />
      <span className="sr-only">Carregando…</span>
    </div>
  );
}

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-md rounded-2xl border bg-card p-8 text-center shadow-card">
      <h2 className="text-lg font-semibold">Não foi possível carregar</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Verifique sua conexão e tente novamente.
      </p>
      <Button
        className="mt-5"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Tentar novamente
      </Button>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="mx-auto max-w-md rounded-2xl border bg-card p-8 text-center shadow-card">
      <h2 className="text-lg font-semibold">Não encontrado</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Este item não existe ou você não tem acesso a ele.
      </p>
      <Button asChild className="mt-5">
        <Link to="/painel">Voltar ao painel</Link>
      </Button>
    </div>
  );
}
