import Link from "next/link";
import {
  type ApplicationEntry,
  applicationStatus,
  practiceLabel,
} from "@/lib/applications";
import { formatDate } from "@/lib/format";

/** The row label's ink: refusals in red, the rest quiet. */
function statusInk(status: ApplicationEntry["status"]) {
  return status === "REJECTED" ? "text-danger" : "text-muted";
}

/** The quiet facts of a list row's period cell. */
function PeriodCell({ application }: { application: ApplicationEntry }) {
  const { dateRange, remuneration } = application.listing;
  if (!dateRange && !remuneration) {
    return <span className="text-xs text-muted">—</span>;
  }
  return (
    <div className="flex flex-col gap-1">
      {dateRange && (
        <span className="font-data text-xs text-foreground tabular-nums">
          {dateRange}
        </span>
      )}
      {remuneration && (
        <span className="text-xs text-muted tabular-nums">{remuneration}</span>
      )}
    </div>
  );
}

/** What the practice did with the dossier since it was sent. */
function ReadCell({ application }: { application: ApplicationEntry }) {
  if (application.viewed) {
    return (
      <span className="text-xs text-muted tabular-nums">
        {application.viewedAt
          ? `Vue le ${formatDate(application.viewedAt)}`
          : "Consultée"}
      </span>
    );
  }
  return <span className="text-xs text-muted">Pas encore vue</span>;
}

/** When a closed dossier settled, as its third cell reads. */
function ClosureCell({ application }: { application: ApplicationEntry }) {
  const date = application.respondedAt ?? application.updatedAt;
  const prefix =
    application.status === "WITHDRAWN" ? "Retirée le" : "Réponse le";
  return (
    <span className="text-xs text-muted tabular-nums">
      {prefix} {formatDate(date)}
    </span>
  );
}

/**
 * One application as an editorial line of the aligned list — no box, the
 * hairlines of the list do the work: the posting, its period, the read
 * receipt and the status. Five columns on desktop, one stack on mobile.
 */
export function ApplicationListRow({
  application,
  closed = false,
}: {
  application: ApplicationEntry;
  /** Closed dossiers swap the read receipt for the settlement date. */
  closed?: boolean;
}) {
  const status = applicationStatus(application);
  const practice = practiceLabel(application.listing);

  return (
    <Link
      href={`/applications/${application.id}`}
      className="group grid grid-cols-1 items-center gap-3 rounded-lg bg-surface-2 px-5 py-4 transition-colors hover:bg-surface-3 focus-visible:outline-offset-[-2px] md:grid-cols-12"
    >
      <div className="flex min-w-0 flex-col gap-1 md:col-span-5">
        <span className="truncate text-title-md text-foreground">
          {application.listing.title}
        </span>
        {practice && (
          <span className="truncate text-xs text-muted">{practice}</span>
        )}
      </div>

      <div className="md:col-span-3">
        <PeriodCell application={application} />
      </div>

      <div className="md:col-span-2">
        {closed ? (
          <ClosureCell application={application} />
        ) : (
          <ReadCell application={application} />
        )}
      </div>

      <div className="flex items-center md:col-span-2 md:justify-end">
        <span
          className={`text-xs font-medium ${closed ? statusInk(application.status) : "text-primary"}`}
        >
          {status.label}
        </span>
      </div>
    </Link>
  );
}
