import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRightIcon, CheckIcon } from "@/components/atoms/icons";
import { Pill } from "@/components/atoms/pill";
import {
  type ApplicationEntry,
  applicationStatus,
  practiceLabel,
} from "@/lib/applications";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";

/** The row label's ink: refusals in red, the rest quiet. */
function statusInk(status: ApplicationEntry["status"]) {
  return status === "REJECTED" ? "text-danger" : "text-muted";
}

/**
 * The positive answers — shortlisted or accepted — as highlight cards in two
 * columns: they are the ones that need an answer from the member.
 */
export function PositiveApplicationCard({
  application,
  className,
  style,
}: {
  application: ApplicationEntry;
  className?: string;
  style?: CSSProperties;
}) {
  const status = applicationStatus(application);
  const { listing } = application;
  const practice = practiceLabel(listing);

  return (
    <Link
      href={`/applications/${application.id}`}
      style={style}
      className={cn(
        "group flex flex-col justify-between gap-5 rounded-card border border-primary/50 bg-surface-2 p-5 transition-colors hover:bg-surface-3 focus-visible:outline-offset-[-2px]",
        className,
      )}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <Pill tone={status.tone}>
            <CheckIcon aria-hidden="true" className="size-3.5" />
            {status.label}
          </Pill>
          {application.respondedAt && (
            <span className="font-data text-xs text-muted tabular-nums">
              Réponse le {formatDate(application.respondedAt)}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <h3 className="line-clamp-2 text-balance text-title-lg text-foreground">
            {listing.title}
          </h3>
          {practice && (
            <p className="truncate text-sm text-muted">{practice}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
          {listing.dateRange && (
            <span className="text-sm text-foreground tabular-nums">
              {listing.dateRange}
            </span>
          )}
          {listing.remuneration && (
            <span className="font-data text-xs text-primary tabular-nums">
              {listing.remuneration}
            </span>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-label-lg text-primary">
          Ouvrir
          <ArrowRightIcon
            aria-hidden="true"
            className="size-4 transition-transform duration-(--duration-state) group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </Link>
  );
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
      className="group grid grid-cols-1 items-center gap-3 rounded-control px-2 py-5 transition-colors hover:bg-surface-2/60 focus-visible:outline-offset-[-2px] md:grid-cols-12"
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

/** The editorial list that aligns the rows of one section. */
export function ApplicationList({ children }: { children: ReactNode }) {
  return (
    <div className="divide-y divide-border border-t border-border">
      {children}
    </div>
  );
}
