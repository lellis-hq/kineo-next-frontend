import { Avatar } from "@/components/atoms/avatar";
import { Badge } from "@/components/atoms/badge";
import { VerifiedBadge } from "@/components/molecules/verified-badge";
import { isAwaitingDecision, STATUS_META } from "@/lib/applications";
import {
  type ReceivedApplication,
  receivedDecisionLabel,
  specialtyLabel,
} from "@/lib/listings";

/** One candidate of the inspector, above their quick decisions. */
export function CandidateRow({
  application,
  onOpenDossier,
  onShortlist,
  onReject,
  busy,
}: {
  application: ReceivedApplication;
  onOpenDossier: () => void;
  onShortlist: () => void;
  onReject: () => void;
  busy: boolean;
}) {
  const { applicant } = application;
  const deciding = isAwaitingDecision(application.status);
  const status = STATUS_META[application.status];

  return (
    <article className="flex flex-col gap-3 py-5 first:pt-1 last:pb-0">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-3.5">
          <Avatar
            name={applicant.displayName}
            image={applicant.image}
            className="size-11 shrink-0"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-title-md font-medium text-foreground">
                {applicant.displayName}
              </span>
              {!application.viewed && (
                <Badge tone="info" className="font-medium">
                  Nouveau
                </Badge>
              )}
              {applicant.verified && <VerifiedBadge label="RPPS vérifié" />}
            </div>
            <span className="text-sm text-muted">
              {specialtyLabel(applicant.specialty)}
              {applicant.city ? ` · ${applicant.city}` : ""}
            </span>
          </div>
        </div>
        <span className="shrink-0 font-data text-xs text-muted tabular-nums">
          {application.submittedLabel}
        </span>
      </div>

      {application.message && (
        <p className="line-clamp-2 leading-relaxed text-sm text-muted">
          «&nbsp;{application.message}&nbsp;»
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenDossier}
          className="text-sm font-medium text-primary hover:underline"
        >
          Voir le dossier
        </button>
        {deciding ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={onReject}
              className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground disabled:opacity-50"
            >
              Décliner
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onShortlist}
              className="rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
            >
              {application.status === "PENDING" ? "Retenir" : "Accepter"}
            </button>
          </div>
        ) : (
          <Badge tone={status.badgeTone}>
            {receivedDecisionLabel(application)}
          </Badge>
        )}
      </div>
    </article>
  );
}
