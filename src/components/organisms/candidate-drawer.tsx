"use client";

import { useEffect, useState } from "react";
import { Avatar } from "@/components/atoms/avatar";
import { Badge } from "@/components/atoms/badge";
import { CheckIcon, CloseIcon, FileTextIcon } from "@/components/atoms/icons";
import { PendingButton } from "@/components/molecules/pending-button";
import { isAwaitingDecision, STATUS_META } from "@/lib/applications";
import { applicationCvUrl } from "@/lib/files";
import { formatDate } from "@/lib/format";
import { type ReceivedApplication, specialtyLabel } from "@/lib/listings";

/**
 * The candidate's dossier, as a floating drawer over the pilotage view: the
 * identity and its verifications, the full message, the facts the listing
 * answers, the CV, and the decision. Every fact the backend does not carry is
 * simply absent — nothing is invented.
 */
export function CandidateDrawer({
  application,
  listing,
  onClose,
  onShortlist,
  onAccept,
  onReject,
}: {
  application: ReceivedApplication;
  listing: { title: string; dateRange?: string };
  onClose: () => void;
  onShortlist: () => Promise<void>;
  onAccept: () => Promise<void>;
  onReject: () => Promise<void>;
}) {
  const { applicant } = application;
  const status = STATUS_META[application.status];
  const deciding = isAwaitingDecision(application.status);
  const [pendingAction, setPendingAction] = useState<
    "reject" | "shortlist" | "accept" | null
  >(null);

  const run = async (
    key: typeof pendingAction,
    action: () => Promise<void>,
  ) => {
    setPendingAction(key);
    try {
      await action();
    } finally {
      setPendingAction(null);
    }
  };

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-background/70 p-0 sm:p-4">
      <button
        type="button"
        aria-label="Fermer le dossier"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Dossier de ${applicant.displayName}`}
        className="relative flex max-h-full w-full max-w-lg flex-col gap-6 overflow-y-auto rounded-card border border-border bg-surface-2 p-6 sm:p-8"
      >
        <header className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <Avatar
              name={applicant.displayName}
              image={applicant.image}
              className="size-12 shrink-0"
            />
            <div className="min-w-0">
              <h2 className="text-balance text-headline-md">
                {applicant.displayName}
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                {specialtyLabel(applicant.specialty)}
                {applicant.city ? ` · ${applicant.city}` : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le dossier"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface-3 text-muted transition-colors hover:text-foreground"
          >
            <CloseIcon className="size-4" />
          </button>
        </header>

        <div className="flex flex-wrap items-center gap-2">
          {applicant.verified && (
            <Badge tone="success" className="font-medium">
              <CheckIcon aria-hidden="true" className="size-3.5" />
              RPPS vérifié
            </Badge>
          )}
          <Badge tone={status.badgeTone}>{status.label}</Badge>
          <span className="font-data text-xs text-muted tabular-nums">
            {application.submittedLabel}
          </span>
        </div>

        {application.message && (
          <blockquote className="border-y border-border py-6 text-sm leading-relaxed text-foreground/90">
            «&nbsp;{application.message}&nbsp;»
          </blockquote>
        )}

        <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
          <div className="flex flex-col gap-1">
            <dt className="text-xs text-muted">Annonce visée</dt>
            <dd className="text-sm font-medium text-foreground">
              {listing.title}
            </dd>
          </div>
          {listing.dateRange && (
            <div className="flex flex-col gap-1">
              <dt className="text-xs text-muted">Période</dt>
              <dd className="text-sm font-medium text-foreground tabular-nums">
                {listing.dateRange}
              </dd>
            </div>
          )}
          {application.viewedAt && (
            <div className="flex flex-col gap-1">
              <dt className="text-xs text-muted">Consultée le</dt>
              <dd className="text-sm text-foreground tabular-nums">
                {formatDate(application.viewedAt)}
              </dd>
            </div>
          )}
          {application.rejectionReason && (
            <div className="col-span-2 flex flex-col gap-1">
              <dt className="text-xs text-muted">Motif indiqué</dt>
              <dd className="text-sm text-foreground">
                {application.rejectionReason}
              </dd>
            </div>
          )}
        </dl>

        <div className="flex flex-col gap-2">
          <span className="text-xs text-muted">Justificatif</span>
          <a
            href={applicationCvUrl(application.id)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-3"
          >
            <FileTextIcon aria-hidden="true" className="size-4 text-primary" />
            Voir le CV joint
          </a>
        </div>

        {deciding && (
          <footer className="flex items-center justify-between gap-3 border-t border-border pt-5">
            <PendingButton
              variant="ghost"
              pending={pendingAction === "reject"}
              idleLabel="Décliner"
              pendingLabel="Refus…"
              onClick={() => void run("reject", onReject)}
            />
            {application.status === "PENDING" ? (
              <PendingButton
                variant="primary"
                pending={pendingAction === "shortlist"}
                idleLabel="Retenir"
                pendingLabel="Présélection…"
                onClick={() => void run("shortlist", onShortlist)}
              />
            ) : (
              <PendingButton
                variant="primary"
                pending={pendingAction === "accept"}
                idleLabel="Confirmer le remplaçant"
                pendingLabel="Acceptation…"
                onClick={() => void run("accept", onAccept)}
              />
            )}
          </footer>
        )}
        {!deciding && (
          <footer className="border-t border-border pt-5 text-sm text-muted">
            Dossier clos — la décision est enregistrée.
          </footer>
        )}
      </aside>
    </div>
  );
}
