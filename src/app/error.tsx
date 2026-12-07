"use client";

import { Button } from "@/components/atoms/button";
import { ArrowLeftIcon } from "@/components/atoms/icons";
import { AuthCard } from "@/components/organisms/auth-card";
import { ApiError } from "@/lib/api-client";
import { classifyError, type ErrorKind, errorMessage } from "@/lib/api-errors";

/** One short heading per failure kind, above the sentence it carries. */
const TITLE_BY_KIND: Record<ErrorKind, string> = {
  session: "Votre session a expiré",
  "not-found": "Page introuvable",
  forbidden: "Accès refusé",
  conflict: "L'opération a été refusée",
  validation: "Requête invalide",
  unavailable: "Le service est momentanément surchargé",
  "service-down": "Le service est momentanément hors service",
  unknown: "Une erreur est survenue",
};

/** Outside the `(site)` chrome, so it takes the auth screens' card and logo. */
export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const kind = classifyError(error);
  const status = error instanceof ApiError ? error.status : null;
  const code = error instanceof ApiError ? (error.code ?? null) : null;
  const digest = error.digest ?? null;

  return (
    <AuthCard title={TITLE_BY_KIND[kind]} subtitle={errorMessage(error)}>
      <Button size="lg" onClick={reset} className="w-full">
        Réessayer
      </Button>
      <div className="mt-4 text-center">
        <Button href="/" variant="ghost">
          <ArrowLeftIcon className="h-4 w-4" />
          Accueil
        </Button>
      </div>
      <dl className="mt-6 space-y-1.5 rounded-control border border-border bg-surface-2 px-3.5 py-3 text-left">
        <div className="flex justify-between gap-3">
          <dt className="text-2xs text-muted">Statut HTTP</dt>
          <dd className="font-mono text-2xs text-foreground tabular-nums">
            {status ?? "—"}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-2xs text-muted">Code</dt>
          <dd className="font-mono text-2xs text-foreground">{code ?? "—"}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-2xs text-muted">Référence</dt>
          <dd className="font-mono text-2xs break-all text-foreground tabular-nums">
            {digest ?? "—"}
          </dd>
        </div>
      </dl>
    </AuthCard>
  );
}
