"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { PencilIcon } from "@/components/atoms/icons";
import { CountedTextarea } from "@/components/molecules/counted-textarea";
import { FormActions } from "@/components/molecules/form-actions";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { errorMessage } from "@/lib/api-errors";
import { MESSAGE_MAX_LENGTH, MESSAGE_PLACEHOLDER } from "@/lib/applications";
import { useAsyncSubmit } from "@/lib/hooks/use-async-submit";

export interface ApplicationMessageProps {
  message?: string;
  /** Editable while the application is pending — the caller gates this. */
  canEdit?: boolean;
  onSaveMessage: (message: string) => Promise<void>;
}

/** Editing is refused once the practice has answered: a state, not a fault. */
const MESSAGE_COPY = {
  conflict: "Cette candidature ne peut plus être modifiée.",
  unavailable: "L'enregistrement a échoué pour le moment. Veuillez réessayer.",
  "service-down":
    "Le service est hors service : votre message n'a pas été enregistré. Réessayez dans quelques minutes.",
} as const;

export function ApplicationMessage({
  message,
  canEdit = false,
  onSaveMessage,
}: ApplicationMessageProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const {
    pending: saving,
    error,
    run,
    clearError,
  } = useAsyncSubmit((err) => errorMessage(err, MESSAGE_COPY));

  function startEditing() {
    setDraft(message ?? "");
    clearError();
    setEditing(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (await run(() => onSaveMessage(trimmed))) setEditing(false);
  }

  if (editing) {
    return (
      <section
        aria-label="Votre message"
        className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-7"
      >
        <h2 className="text-headline-md">Votre message</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <CountedTextarea
            label="Votre message"
            value={draft}
            onChange={setDraft}
            rows={4}
            maxLength={MESSAGE_MAX_LENGTH}
            placeholder={MESSAGE_PLACEHOLDER}
          />

          {error && (
            <InlineAlert as="p" tone="danger">
              {error}
            </InlineAlert>
          )}

          <FormActions
            pending={saving}
            submitDisabled={!draft.trim()}
            submitLabel="Enregistrer"
            pendingLabel="Enregistrement…"
            onCancel={() => setEditing(false)}
          />
        </form>
      </section>
    );
  }

  return (
    <section
      aria-label="Votre message"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-7"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-headline-md">Votre message</h2>
        {canEdit && (
          <button
            type="button"
            onClick={startEditing}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-xs text-muted transition-colors hover:text-foreground"
          >
            <PencilIcon className="size-3.5" />
            {message ? "Modifier" : "Ajouter un message"}
          </button>
        )}
      </div>

      {message ? (
        <blockquote className="rounded-lg bg-surface-2 p-4 text-sm leading-relaxed whitespace-pre-line text-foreground">
          {message}
        </blockquote>
      ) : (
        <p className="text-sm italic text-muted">
          Aucun message n'a été envoyé avec cette candidature.
        </p>
      )}

      <p className="text-xs text-muted">
        {canEdit
          ? "Modifiable tant que le cabinet n'a pas répondu (verrouillée après décision)."
          : "Verrouillée : cette candidature ne peut plus être modifiée."}
      </p>
    </section>
  );
}
