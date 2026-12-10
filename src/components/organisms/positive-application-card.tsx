import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRightIcon, CheckIcon } from "@/components/atoms/icons";
import { Pill } from "@/components/atoms/pill";
import {
  type ApplicationEntry,
  applicationStatus,
  practiceLabel,
} from "@/lib/applications";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";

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
        "group flex flex-col justify-between gap-5 rounded-xl border border-primary/45 bg-surface p-6 transition-colors hover:bg-surface-2 focus-visible:outline-offset-[-2px]",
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

      <div className="flex items-center justify-between gap-4 rounded-lg bg-surface-2 px-4 py-3">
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
