"use client";

import { useState } from "react";
import { Avatar } from "@/components/atoms/avatar";
import { Badge } from "@/components/atoms/badge";
import { CheckIcon, FileTextIcon } from "@/components/atoms/icons";
import { Drawer } from "@/components/molecules/drawer";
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

  return (
    <Drawer
      label={`Dossier de ${applicant.displayName}`}
      onClose={onClose}
      className="gap-6"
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
    </Drawer>
  );
}
