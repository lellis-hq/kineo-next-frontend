import {
  type ApplicationEntry,
  decisionHeadline,
  decisionSummary,
  isAwaitingDecision,
  STATUS_HEADLINES,
  STATUS_META,
} from "@/lib/applications";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/format";
import type { BadgeTone } from "@/lib/ui-tokens";

/** Ink of the headline, per outcome: colour when decided, plain while open. */
const TONE_INK: Record<BadgeTone, string> = {
  neutral: "text-foreground",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  info: "text-info",
};

function buildOpenSummary(application: ApplicationEntry): string {
  if (application.status === "SHORTLISTED") {
    return application.viewedAt
      ? `Consultée le ${formatDateTime(application.viewedAt)}, votre profil a été retenu par le cabinet.`
      : "Votre profil a été retenu par le cabinet.";
  }

  return application.viewedAt
    ? `Consultée par le cabinet le ${formatDateTime(application.viewedAt)}, réponse en attente.`
    : `Envoyée le ${formatDateTime(application.createdAt)}, pas encore consultée par le cabinet.`;
}

/**
 * What happened, once something did. The decision source comes first: it
 * separates "refused" from "closed with nobody chosen". The practice's own
 * words are appended only when it decided itself.
 */
function buildDecidedSummary(application: ApplicationEntry): string {
  return decisionSummary(application);
}

/**
 * The status as one editorial line under the journey: a coloured headline,
 * an em dash, then the explanation. No box — the tracking card already
 * carries the surface.
 */
export function ApplicationStatusBanner({
  application,
  className,
}: {
  application: ApplicationEntry;
  className?: string;
}) {
  const stillOpen = isAwaitingDecision(application.status);

  // The status covers rows written before `decisionSource` existed.
  const headline = decisionHeadline(
    application,
    (status) => STATUS_HEADLINES[status],
  );

  const summary = stillOpen
    ? buildOpenSummary(application)
    : buildDecidedSummary(application);

  const meta = STATUS_META[application.status];

  return (
    <p
      className={cn(
        "border-t border-border pt-4 text-sm leading-relaxed text-muted text-pretty",
        className,
      )}
    >
      <strong className={cn("font-medium", TONE_INK[meta.badgeTone])}>
        {headline}
      </strong>{" "}
      — {summary}
    </p>
  );
}
