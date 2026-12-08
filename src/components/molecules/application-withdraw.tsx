"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { Button } from "@/components/atoms/button";
import { CountedTextarea } from "@/components/molecules/counted-textarea";
import { FormActions } from "@/components/molecules/form-actions";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { errorMessage } from "@/lib/api-errors";
import { REASON_MAX_LENGTH } from "@/lib/applications";
import { useAsyncSubmit } from "@/lib/hooks/use-async-submit";

export interface ApplicationWithdrawProps {
  onWithdraw: (reason: string) => Promise<void>;
  className?: string;
}

/** Withdrawing is refused once the practice has answered: a state, not a fault. */
const WITHDRAW_COPY = {
  conflict:
    "Cette candidature ne peut plus être retirée dans son statut actuel.",
  unavailable: "Le retrait a échoué pour le moment. Veuillez réessayer.",
  "service-down":
    "Le service est hors service : le retrait n'a pas été enregistré. Réessayez dans quelques minutes.",
} as const;

export function ApplicationWithdraw({
  onWithdraw,
  className,
}: ApplicationWithdrawProps) {
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState("");
  const {
    pending: submitting,
    error,
    run,
    clearError,
  } = useAsyncSubmit((err) => errorMessage(err, WITHDRAW_COPY));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await run(() => onWithdraw(reason));
  }

  return (
    <section aria-label="Retrait de la candidature" className={className}>
      {confirming ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-sm font-medium text-foreground">
              Retirer ma candidature
            </h2>
            <p className="text-sm text-muted">
              Votre candidature ne sera plus visible par le cabinet. Cette
              action est définitive.
            </p>
          </div>

          <CountedTextarea
            label="Motif du retrait (optionnel)"
            value={reason}
            onChange={setReason}
            maxLength={REASON_MAX_LENGTH}
            placeholder="Ex. : j'ai finalement trouvé un remplacement sur la même période…"
          />

          {error && (
            <InlineAlert as="p" tone="danger">
              {error}
            </InlineAlert>
          )}

          <FormActions
            variant="danger"
            pending={submitting}
            submitLabel="Confirmer le retrait"
            pendingLabel="Retrait en cours…"
            onCancel={() => {
              setConfirming(false);
              clearError();
            }}
          />
        </form>
      ) : (
        <div className="flex flex-col gap-4 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="text-sm font-medium text-foreground">
              Vous n'êtes plus disponible ?
            </h2>
            <p className="text-sm text-muted">
              Le retrait est définitif : le cabinet n'aura plus accès à votre
              candidature.
            </p>
          </div>
          <Button
            variant="ghost"
            className="shrink-0 rounded-full border border-danger/50 px-4 py-2 text-xs text-danger hover:bg-danger hover:text-danger-foreground"
            onClick={() => setConfirming(true)}
          >
            Retirer ma candidature
          </Button>
        </div>
      )}
    </section>
  );
}
