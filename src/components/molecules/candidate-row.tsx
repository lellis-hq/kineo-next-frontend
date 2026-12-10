import { Avatar } from "@/components/atoms/avatar";
import { Badge } from "@/components/atoms/badge";
import { CandidateDecisionPanel } from "@/components/molecules/candidate-decision-panel";
import { isAwaitingDecision, STATUS_META } from "@/lib/applications";
import {
  isNewCandidate,
  type ReceivedApplication,
  receivedDecisionLabel,
  specialtyLabel,
} from "@/lib/listings";

/**
 * One candidate of the inspector. The whole card opens the dossier; the name
 * is the keyboard-reachable way in, and the decision panel stops the
 * propagation.
 */
export function CandidateRow({
  application,
  onOpenDossier,
  onShortlist,
  onAccept,
  onReject,
  onReopen,
  onCancelPlacement,
  busy,
}: {
  application: ReceivedApplication;
  onOpenDossier: () => void;
  onShortlist: () => void;
  onAccept: () => void;
  onReject: (reason?: string) => void;
  onReopen: () => void;
  onCancelPlacement: () => void;
  busy: boolean;
}) {
  const { applicant } = application;
  const deciding = isAwaitingDecision(application.status);
  const status = STATUS_META[application.status];
  const isNew = isNewCandidate(application);

  return (
    <article
      onClick={(event) => {
        if (
          (event.target as HTMLElement).closest(
            "button, a, input, textarea, select, label",
          )
        ) {
          return;
        }
        onOpenDossier();
      }}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpenDossier();
        }
      }}
      className="flex cursor-pointer flex-col gap-4 rounded-xl border border-border bg-surface-2 p-5 transition-colors hover:border-primary/30 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <Avatar
            name={applicant.displayName}
            image={applicant.image}
            className={
              isNew
                ? "size-11 shrink-0 border-primary bg-primary text-primary-foreground"
                : "size-11 shrink-0 border-border bg-surface text-foreground"
            }
          />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onOpenDossier();
                }}
                className="text-left text-title-md font-medium text-foreground transition-colors hover:text-primary"
              >
                {applicant.displayName}
              </button>
              {isNew && <Badge tone="info">Nouveau</Badge>}
            </div>
            <span className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
              <span>
                {specialtyLabel(applicant.specialty)}
                {applicant.city ? ` · ${applicant.city}` : ""}
              </span>
              {applicant.verified && <span>· RPPS vérifié</span>}
              <span className="tabular-nums">
                · {application.submittedLabel}
              </span>
            </span>
          </div>
        </div>
        {!deciding && (
          <Badge tone={status.badgeTone} className="shrink-0">
            {receivedDecisionLabel(application) ?? status.label}
          </Badge>
        )}
      </div>

      {application.message && (
        <p className="line-clamp-2 leading-relaxed text-sm text-muted">
          «&nbsp;{application.message}&nbsp;»
        </p>
      )}

      <CandidateDecisionPanel
        application={application}
        busy={busy}
        onShortlist={onShortlist}
        onAccept={onAccept}
        onReject={onReject}
        onReopen={onReopen}
        onCancelPlacement={onCancelPlacement}
      />
    </article>
  );
}
