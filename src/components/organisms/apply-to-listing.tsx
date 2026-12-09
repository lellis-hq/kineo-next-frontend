"use client";

import Link from "next/link";
import { Button } from "@/components/atoms/button";
import { CheckIcon, FileTextIcon } from "@/components/atoms/icons";
import { CountedTextarea } from "@/components/molecules/counted-textarea";
import { FormActions } from "@/components/molecules/form-actions";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { MESSAGE_MAX_LENGTH, MESSAGE_PLACEHOLDER } from "@/lib/applications";
import { CV_ACCEPT, CV_MAX_BYTES, formatSize } from "@/lib/files";
import { useApplyToListing } from "@/lib/hooks/use-apply-to-listing";
import type { ApiStoredFile } from "@/lib/types/api";

/**
 * The apply band of a listing detail page: the capacity and its call to
 * action, the form opening in place, then a confirmation. The writes live in
 * `useApplyToListing`; who sees the band is decided by the server page.
 */
export function ApplyToListing({
  listingId,
  cv,
  capacity,
}: {
  listingId: string;
  /** The CV already on the reader's profile, if any. */
  cv: ApiStoredFile | null;
  /** « N places restantes », computed by the server page. */
  capacity: string;
}) {
  const {
    state,
    open,
    close,
    draft,
    setDraft,
    pickedCv,
    setPickedCv,
    pickError,
    cvWarning,
    sending,
    error,
    input,
    pick,
    submit,
  } = useApplyToListing({ listingId });

  return (
    <section
      aria-label="Postuler à cette annonce"
      className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-6"
    >
      {state === "sent" ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-medium text-success">
              <CheckIcon className="size-4" />
              Candidature envoyée
            </p>
            <Link
              href="/applications"
              className="text-label-lg text-primary hover:underline"
            >
              Voir mes candidatures
            </Link>
          </div>
          {cvWarning ? (
            <InlineAlert as="p" tone="warning">
              {cvWarning}
            </InlineAlert>
          ) : (
            <p className="text-xs text-muted">
              Votre CV a été joint à la candidature.
            </p>
          )}
        </div>
      ) : state === "closed" ? (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-title-lg">{capacity}</span>
            <p className="text-xs text-muted">
              Un court message et votre CV suffisent — le message est
              facultatif.
            </p>
          </div>
          <Button
            onClick={open}
            className="shrink-0 rounded-full px-6 py-2.5 text-label-lg"
          >
            Postuler
          </Button>
        </div>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
          className="flex flex-col gap-4"
        >
          <CountedTextarea
            label="Message personnalisé (facultatif)"
            value={draft}
            onChange={setDraft}
            rows={4}
            maxLength={MESSAGE_MAX_LENGTH}
            placeholder={MESSAGE_PLACEHOLDER}
          />

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <span className="flex min-w-0 items-center gap-2 text-xs text-muted">
                <FileTextIcon className="size-4 shrink-0 text-primary" />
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
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  onClick={() => input.current?.click()}
                  disabled={sending}
                  className="px-3 py-1.5 text-label-lg"
                >
                  {pickedCv ? "Changer" : "Choisir un fichier"}
                </Button>
                {pickedCv && (
                  <Button
                    variant="ghost"
                    onClick={() => setPickedCv(null)}
                    disabled={sending}
                    className="px-3 py-1.5 text-muted"
                  >
                    Retirer
                  </Button>
                )}
              </div>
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
            submitLabel="Envoyer"
            pendingLabel="Envoi…"
            onCancel={close}
            className="mt-1 sm:justify-end"
          />
        </form>
      )}
    </section>
  );
}
