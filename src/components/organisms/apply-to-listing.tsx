"use client";

/**
 * The apply card of a listing detail page: a call to action first, the form
 * opening in place, then a confirmation. The backend snapshots the profile CV
 * onto the application, so a file picked here is first uploaded to the
 * profile — replacing it — then copied. Who sees the card is decided by the
 * server page; a refusal is reported through `applyErrorMessage`.
 */

import { useRouter } from "next/navigation";
import { type FormEvent, useRef, useState } from "react";
import { Button } from "@/components/atoms/button";
import { CheckIcon, FileTextIcon } from "@/components/atoms/icons";
import { CountedTextarea } from "@/components/molecules/counted-textarea";
import { FormActions } from "@/components/molecules/form-actions";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { ApiError } from "@/lib/api-client";
import {
  APPLY_SUCCESS,
  applyErrorMessage,
  applyToListing,
  MESSAGE_MAX_LENGTH,
  MESSAGE_PLACEHOLDER,
} from "@/lib/applications";
import {
  attachCvToApplication,
  CV_ACCEPT,
  CV_MAX_BYTES,
  cvAttachErrorMessage,
  fileErrorMessage,
  formatSize,
  uploadProfileCv,
} from "@/lib/files";
import { useAsyncSubmit } from "@/lib/hooks/use-async-submit";
import { signInOnExpiredSession } from "@/lib/session-redirect";
import type { ApiStoredFile } from "@/lib/types/api";

/** `sent` is terminal: nothing here un-applies. */
type ApplyState = "closed" | "open" | "sent";

/** Upload failures need the file wording; the rest, the application's. */
function submitErrorMessage(error: unknown) {
  if (
    error instanceof ApiError &&
    (error.status === 413 || error.status === 415)
  ) {
    return fileErrorMessage(error);
  }
  return applyErrorMessage(error);
}

export function ApplyToListing({
  listingId,
  cv,
}: {
  listingId: string;
  /** The CV already on the reader's profile, if any. */
  cv: ApiStoredFile | null;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<ApplyState>("closed");
  const [draft, setDraft] = useState("");
  const [pickedCv, setPickedCv] = useState<File | null>(null);
  const [pickError, setPickError] = useState("");
  const [cvWarning, setCvWarning] = useState("");
  const {
    pending: sending,
    error,
    run,
  } = useAsyncSubmit((err) =>
    signInOnExpiredSession(err, router) ? null : submitErrorMessage(err),
  );

  function pick(files: FileList | null) {
    setPickError("");
    const chosen = files?.[0];
    if (!chosen) return;
    if (chosen.type !== "application/pdf" && !chosen.name.endsWith(".pdf")) {
      setPickError("Seuls les fichiers PDF sont acceptés.");
      return;
    }
    if (chosen.size > CV_MAX_BYTES) {
      setPickError(`Le CV doit faire moins de ${formatSize(CV_MAX_BYTES)}.`);
      return;
    }
    setPickedCv(chosen);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = draft.trim();
    let created = false;
    await run(async () => {
      if (pickedCv) {
        await uploadProfileCv(pickedCv);
        setPickedCv(null);
        if (input.current) input.current.value = "";
      }
      const application = await applyToListing(listingId, trimmed || undefined);
      created = true;
      try {
        await attachCvToApplication(application.id);
      } catch (error) {
        // The application is saved; a missing CV is a warning, not a refusal.
        setCvWarning(cvAttachErrorMessage(error));
      }
    });
    if (created) setState("sent");
  }

  if (state === "sent") {
    return (
      <section aria-label="Candidature envoyée" className="flex flex-col gap-3">
        <p className="flex items-center gap-2 text-sm font-medium">
          <CheckIcon className="size-4" />
          {APPLY_SUCCESS}
        </p>
        {cvWarning ? (
          <InlineAlert as="p" tone="warning">
            {cvWarning}
          </InlineAlert>
        ) : (
          <p className="text-sm text-muted">
            Votre CV a été joint à la candidature.
          </p>
        )}
        <p className="text-sm text-muted">
          Vous pouvez suivre son état depuis vos candidatures.
        </p>
        <div className="mt-2">
          <Button href="/applications" variant="secondary">
            Voir mes candidatures
          </Button>
        </div>
      </section>
    );
  }

  if (state === "closed") {
    return (
      <section aria-label="Postuler" className="flex flex-col gap-4">
        <p className="text-sm leading-relaxed text-muted">
          Un court message et votre CV suffisent — le message est facultatif.
        </p>
        <Button onClick={() => setState("open")} className="w-full">
          Postuler
        </Button>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <CountedTextarea
        label="Message au cabinet (optionnel)"
        value={draft}
        onChange={setDraft}
        rows={4}
        maxLength={MESSAGE_MAX_LENGTH}
        placeholder={MESSAGE_PLACEHOLDER}
      />

      <div className="flex flex-col gap-2">
        <span className="field-label">CV</span>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-3">
          <span className="flex min-w-0 items-center gap-2 text-sm text-foreground">
            <FileTextIcon className="size-4 shrink-0 text-muted" />
            <span className="truncate">
              {pickedCv
                ? pickedCv.name
                : cv
                  ? `${cv.originalName} — votre CV de profil`
                  : "Aucun CV"}
            </span>
          </span>
          <input
            ref={input}
            type="file"
            accept={CV_ACCEPT}
            className="hidden"
            aria-label="Choisir un CV"
            onChange={(event) => pick(event.target.files)}
          />
          <Button
            variant="outline"
            onClick={() => input.current?.click()}
            disabled={sending}
            className="px-4 py-2"
          >
            {pickedCv ? "Changer de fichier" : "Choisir un fichier"}
          </Button>
          {pickedCv && (
            <Button
              variant="ghost"
              onClick={() => setPickedCv(null)}
              disabled={sending}
              className="px-3 py-2 text-muted"
            >
              Retirer
            </Button>
          )}
        </div>
        <p className="text-xs text-faint">
          PDF uniquement · {formatSize(CV_MAX_BYTES)} maximum.
          {pickedCv
            ? " Ce fichier remplacera le CV de votre profil, puis sera joint à la candidature."
            : cv
              ? " Votre CV de profil sera joint automatiquement."
              : " Sans fichier choisi, la candidature part sans CV."}
        </p>
        {pickError && (
          <InlineAlert as="p" tone="danger">
            {pickError}
          </InlineAlert>
        )}
      </div>

      {error && (
        <InlineAlert as="p" tone="danger">
          {error}
        </InlineAlert>
      )}

      <FormActions
        pending={sending}
        submitLabel="Envoyer la candidature"
        pendingLabel="Envoi…"
        onCancel={() => setState("closed")}
      />
    </form>
  );
}
