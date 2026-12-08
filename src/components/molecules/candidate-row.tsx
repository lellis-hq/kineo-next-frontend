import { Avatar } from "@/components/atoms/avatar";
import { Badge } from "@/components/atoms/badge";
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
    <article className="flex flex-col gap-3 rounded-xl border border-border bg-surface-3/60 p-4 transition-colors hover:border-primary/30 sm:p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-3.5">
          <Avatar
            name={applicant.displayName}
            image={applicant.image}
            className="size-11 shrink-0"
          />
          <div className="min-w-0">
            <span className="text-title-md font-medium text-foreground">
              {applicant.displayName}
            </span>
            <span className="text-xs text-muted">
              {specialtyLabel(applicant.specialty)}
              {applicant.city ? ` · ${applicant.city}` : ""}
              {applicant.verified ? " · RPPS vérifié" : ""}
            </span>
          </div>
        </div>
        <span className="shrink-0 font-data text-xs text-muted tabular-nums">
          {application.viewed ? "" : "Nouveau · "}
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
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground disabled:opacity-50"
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
