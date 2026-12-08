import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/atoms/badge";
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronRightIcon,
} from "@/components/atoms/icons";
import {
  type ApplicationEntry,
  applicationStatus,
  practiceLabel,
} from "@/lib/applications";
import { formatDate } from "@/lib/format";

/**
 * The positive answers — shortlisted or accepted — as highlight cards in two
 * columns: they are the ones that need an answer from the member.
 */
export function PositiveApplicationCard({
  application,
}: {
  application: ApplicationEntry;
}) {
  const status = applicationStatus(application);
  const { listing } = application;
  const practice = practiceLabel(listing);

  return (
    <Link
      href={`/applications/${application.id}`}
      className="group flex flex-col justify-between gap-4 rounded-card border border-primary/50 bg-surface-2 p-4 transition-colors hover:bg-surface-3 focus-visible:outline-offset-[-2px]"
    >
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <Badge tone={status.tone} className="font-medium">
            <CheckIcon aria-hidden="true" className="size-3.5" />
            {status.label}
          </Badge>
          {application.respondedAt && (
            <span className="font-data text-xs text-muted tabular-nums">
              Réponse le {formatDate(application.respondedAt)}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-0.5">
          <h3 className="line-clamp-2 text-balance text-title-lg text-foreground">
            {listing.title}
          </h3>
          {practice && (
            <p className="truncate text-sm text-muted">{practice}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-border pt-3">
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
    return <span className="text-sm text-muted">—</span>;
  }
  return (
    <div className="flex flex-col gap-1">
      {dateRange && (
        <span className="text-sm text-foreground tabular-nums">
          {dateRange}
        </span>
      )}
      {remuneration && (
        <span className="font-data text-xs text-muted tabular-nums">
          {remuneration}
        </span>
      )}
    </div>
  );
}

/** What the practice did with the dossier since it was sent. */
function ReadCell({ application }: { application: ApplicationEntry }) {
  if (application.viewed) {
    return (
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-2 shrink-0 rounded-full bg-primary"
        />
        <span className="text-sm text-foreground tabular-nums">
          {application.viewedAt
            ? `Vue le ${formatDate(application.viewedAt)}`
            : "Consultée"}
        </span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="size-2 shrink-0 rounded-full bg-border-strong"
      />
      <span className="text-sm text-muted">Pas encore vue</span>
    </div>
  );
}

/** When a closed dossier settled, as its third cell reads. */
function ClosureCell({ application }: { application: ApplicationEntry }) {
  const date = application.respondedAt ?? application.updatedAt;
  const prefix =
    application.status === "WITHDRAWN" ? "Retirée le" : "Réponse le";
  return (
    <span className="text-sm text-muted tabular-nums">
      {prefix} {formatDate(date)}
    </span>
  );
}

/**
 * One application as a row of the aligned list: the posting, its period, the
 * read receipt and the status. Five columns on desktop, one stack on mobile.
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
      className="group grid grid-cols-1 items-center gap-3 p-5 transition-colors hover:bg-surface-3 focus-visible:outline-offset-[-2px] md:grid-cols-12"
    >
      <div className="flex min-w-0 flex-col gap-1 md:col-span-5">
        <span className="truncate text-title-md text-foreground">
          {application.listing.title}
        </span>
        {practice && (
          <span className="truncate text-sm text-muted">{practice}</span>
        )}
      </div>

      <div className="md:col-span-2">
        <PeriodCell application={application} />
      </div>

      <div className="md:col-span-2">
        {closed ? (
          <ClosureCell application={application} />
        ) : (
          <ReadCell application={application} />
        )}
      </div>

      <div className="flex items-center gap-2 md:col-span-3 md:justify-end">
        <Badge tone={status.tone} className="font-medium">
          {status.label}
        </Badge>
        <ChevronRightIcon
          aria-hidden="true"
          className="hidden size-4 text-muted transition-transform duration-(--duration-state) group-hover:translate-x-0.5 group-hover:text-primary md:inline-block"
        />
      </div>
    </Link>
  );
}

/** The aligned list's desktop column headings, reading over the rows. */
export function ApplicationListHeader({
  closed = false,
}: {
  closed?: boolean;
}) {
  return (
    <div className="hidden grid-cols-12 gap-3 px-5 py-3 text-muted md:grid">
      <span className="col-span-5 text-xs font-medium">
        Annonce &amp; cabinet
      </span>
      <span className="col-span-2 text-xs font-medium">Période</span>
      <span className="col-span-2 text-xs font-medium">
        {closed ? "Résolution" : "Lecture"}
      </span>
      <span className="col-span-3 text-right text-xs font-medium">Statut</span>
    </div>
  );
}

/** The shared card shell that aligns the rows of one section. */
export function ApplicationListCard({ children }: { children: ReactNode }) {
  return (
    <div className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface-2">
      {children}
    </div>
  );
}
