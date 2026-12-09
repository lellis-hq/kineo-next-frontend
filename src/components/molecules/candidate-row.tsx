import { Avatar } from "@/components/atoms/avatar";
import { Badge } from "@/components/atoms/badge";
import { isAwaitingDecision, STATUS_META } from "@/lib/applications";
import {
  isNewCandidate,
  type ReceivedApplication,
  receivedDecisionLabel,
  specialtyLabel,
} from "@/lib/listings";

/**
 * One candidate of the inspector, above their quick decisions. The whole card
 * opens the dossier; the name and the footer link are the keyboard-reachable
 * ways in, and the decision buttons stop the propagation.
 */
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
  const isNew = isNewCandidate(application);

  return (
    <article
      onClick={onOpenDossier}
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

      {deciding && (
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
          <button
            type="button"
            disabled={busy}
            onClick={(event) => {
              event.stopPropagation();
              onReject();
            }}
            className="rounded-full px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground disabled:opacity-50"
          >
            Décliner
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={(event) => {
              event.stopPropagation();
              onShortlist();
            }}
            className="rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
          >
            {application.status === "PENDING" ? "Retenir" : "Accepter"}
          </button>
        </div>
      )}
    </article>
  );
}
