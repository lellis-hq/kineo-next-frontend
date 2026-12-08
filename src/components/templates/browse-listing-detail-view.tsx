import Image from "next/image";
import type { ReactNode } from "react";
import { BackLink } from "@/components/molecules/back-link";
import { fileUrl } from "@/lib/files";
import { formatDurationDays } from "@/lib/format";
import {
  type BrowseListingDetail,
  formatListingAge,
  LISTING_STATUS_META,
  specialtyLabel,
} from "@/lib/listings";
import type { ApiStoredFile } from "@/lib/types/api";
import type { BadgeTone } from "@/lib/ui-tokens";

/** The status and urgency flags as filled pills, on the editorial header. */
const PILL_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-surface-3 text-muted",
  info: "bg-info text-surface",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  danger: "bg-danger text-danger-foreground",
};

function Pill({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-label-sm ${PILL_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}

/** One key fact of the hairline band: a small label over its value. */
function Fact({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <span className="text-label-sm text-muted">{label}</span>
      {children}
    </div>
  );
}

/**
 * One posting as the replacement doctor reads it: a single centered editorial
 * column, in the order a candidate decides. Who may apply is decided by the
 * server page, which hands over `apply` — the one raised surface of the page.
 */
export function BrowseListingDetailView({
  listing,
  photos,
  apply,
}: {
  listing: BrowseListingDetail;
  photos: ApiStoredFile[];
  /** The apply band matched to the reader; the server page never leaves it empty. */
  apply: ReactNode;
}) {
  const status = LISTING_STATUS_META[listing.status];
  const max = listing.maxApplications;
  const identity = [
    specialtyLabel(listing.specialty),
    listing.practiceName,
    listing.city,
  ]
    .filter(Boolean)
    .join(" \u00b7 ");

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex items-center justify-between gap-3">
        <BackLink href="/listings">Annonces</BackLink>
        <span className="text-2xs text-muted">{formatListingAge(listing)}</span>
      </div>

      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {listing.urgent && <Pill tone="danger">Urgent</Pill>}
          <Pill tone={status.tone}>{status.label}</Pill>
        </div>
        <h1 className="text-display-sm text-balance md:text-display">
          {listing.title}
        </h1>
        <p className="text-sm text-muted">{identity}</p>
      </header>

      <section
        aria-label="Repères de l'annonce"
        className="grid grid-cols-1 gap-6 border-y border-border py-6 sm:grid-cols-12 sm:gap-4"
      >
        <Fact label="Période" className="sm:col-span-5">
          <span className="font-mono text-mono-md tabular-nums">
            {listing.dateRange}
          </span>
        </Fact>
        <Fact label="Durée" className="sm:col-span-3">
          <span className="text-title-lg">
            {formatDurationDays(listing.startDate, listing.endDate)}
          </span>
        </Fact>
        <Fact label="Candidats" className="sm:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-mono-md tabular-nums">
              {listing.applicationsCount}
              {max ? ` / ${max}` : ""}
            </span>
          </div>
          {max ? (
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
              <div
                className="h-full rounded-full bg-primary"
                style={{
                  width: `${Math.min(100, Math.round((listing.applicationsCount / max) * 100))}%`,
                }}
              />
            </div>
          ) : null}
        </Fact>
      </section>

      {apply}

      {listing.description ? (
        <section className="flex flex-col gap-4">
          <h2 className="text-headline-md">Le poste</h2>
          <p className="text-sm leading-relaxed whitespace-pre-line text-muted">
            {listing.description}
          </p>
        </section>
      ) : null}

      <section className="flex flex-col gap-4 border-t border-border pt-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="text-headline-md">Le cabinet</h2>
          {identity ? (
            <span className="text-2xs text-muted">
              {[listing.practiceName, listing.city]
                .filter(Boolean)
                .join(" \u00b7 ")}
            </span>
          ) : null}
        </div>
        {photos.length > 0 ? (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {photos.map((photo) => (
              <li
                key={photo.id}
                className="relative h-56 overflow-hidden rounded-xl border border-border bg-surface-2"
              >
                <Image
                  src={fileUrl(photo.id)}
                  alt={photo.originalName}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">
            Le cabinet n'a pas encore ajouté de photo.
          </p>
        )}
      </section>
    </div>
  );
}
