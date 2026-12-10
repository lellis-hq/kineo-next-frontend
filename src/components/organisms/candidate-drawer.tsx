"use client";

import { useState } from "react";
import { Avatar } from "@/components/atoms/avatar";
import { Badge } from "@/components/atoms/badge";
import { CheckIcon, FileTextIcon } from "@/components/atoms/icons";
import { ApplicationHistory } from "@/components/molecules/application-history";
import {
  CandidateDecisionPanel,
  type CandidatePendingAction,
} from "@/components/molecules/candidate-decision-panel";
import { Drawer } from "@/components/molecules/drawer";
import { STATUS_META } from "@/lib/applications";
import { applicationCvUrl } from "@/lib/files";
import { formatDate } from "@/lib/format";
import { useApplicationEvents } from "@/lib/hooks/use-application-events";
import {
  type ReceivedApplication,
  rejectionReasonLabel,
  specialtyLabel,
} from "@/lib/listings";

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
  onReopen,
  onCancelPlacement,
}: {
  application: ReceivedApplication;
  listing: { title: string; dateRange?: string };
  onClose: () => void;
  onShortlist: () => Promise<void>;
  onAccept: () => Promise<void>;
  onReject: (reason?: string) => Promise<void>;
  onReopen: () => Promise<void>;
  onCancelPlacement: () => Promise<void>;
}) {
  const { applicant } = application;
  const status = STATUS_META[application.status];
  const {
    events,
    loading: eventsLoading,
    error: eventsError,
  } = useApplicationEvents(application.id, application.status);
  const [pendingAction, setPendingAction] =
    useState<CandidatePendingAction>(null);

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
        <div className="flex flex-col gap-2 rounded-xl bg-surface-2 p-5">
          <span className="text-label-sm tracking-wider text-muted uppercase">
            Message du candidat
          </span>
          <p className="text-sm leading-relaxed text-foreground">
            «&nbsp;{application.message}&nbsp;»
          </p>
        </div>
      )}

      <dl className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-0.5 rounded-xl bg-surface-2 p-4">
          <dt className="text-label-sm text-muted">Annonce visée</dt>
          <dd className="text-title-md text-foreground">{listing.title}</dd>
        </div>
        {listing.dateRange && (
          <div className="flex flex-col gap-0.5 rounded-xl bg-surface-2 p-4">
            <dt className="text-label-sm text-muted">Période</dt>
            <dd className="text-title-md text-foreground tabular-nums">
              {listing.dateRange}
            </dd>
          </div>
        )}
        {application.viewedAt && (
          <div className="flex flex-col gap-0.5 rounded-xl bg-surface-2 p-4">
            <dt className="text-label-sm text-muted">Consultée le</dt>
            <dd className="text-sm text-foreground tabular-nums">
              {formatDate(application.viewedAt)}
            </dd>
          </div>
        )}
        {rejectionReasonLabel(
          application.rejectionBucket,
          application.rejectionReason,
        ) && (
          <div className="col-span-2 flex flex-col gap-0.5 rounded-xl bg-surface-2 p-4">
            <dt className="text-label-sm text-muted">Motif indiqué</dt>
            <dd className="text-sm text-foreground">
              {rejectionReasonLabel(
                application.rejectionBucket,
                application.rejectionReason,
              )}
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

      <section className="flex flex-col gap-3">
        <h3 className="text-title-md">Historique</h3>
        <ApplicationHistory
          events={events}
          loading={eventsLoading}
          error={eventsError}
        />
      </section>

      <CandidateDecisionPanel
        application={application}
        busy={pendingAction !== null}
        pendingAction={pendingAction}
        onShortlist={() => void run("shortlist", onShortlist)}
        onAccept={() => void run("accept", onAccept)}
        onReject={(reason) => void run("reject", () => onReject(reason))}
        onReopen={() => void run("reopen", onReopen)}
        onCancelPlacement={() => void run("cancelPlacement", onCancelPlacement)}
      />
    </Drawer>
  );
}
