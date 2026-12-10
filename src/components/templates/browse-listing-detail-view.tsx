import type { ReactNode } from "react";
import { Badge } from "@/components/atoms/badge";
import { Pill } from "@/components/atoms/pill";
import { BackLink } from "@/components/molecules/back-link";
import { ListingGallery } from "@/components/organisms/listing-gallery";
import { formatDurationDays, percentOf, plural } from "@/lib/format";
import {
  type BrowseListingDetail,
  formatListingAge,
  LISTING_STATUS_META,
  specialtyLabel,
} from "@/lib/listings";
import type { ApiStoredFile } from "@/lib/types/api";

/** One labelled fact of the decision panel: a small label over its value. */
function FactRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-label-sm tracking-wider text-muted uppercase">
        {label}
      </span>
      {children}
    </div>
  );
}

/**
 * One posting as the replacement doctor reads it: the editorial header, the
 * practice gallery, then the reading column and the sticky decision panel.
 * Who may apply is decided by the server page, which hands over `apply`.
 */
export function BrowseListingDetailView({
  listing,
  photos,
  apply,
}: {
  listing: BrowseListingDetail;
  photos: ApiStoredFile[];
  /** The apply entry matched to the reader; the server page never leaves it empty. */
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
  const practiceFacts = [
    { label: "Établissement", value: listing.practiceName },
    { label: "Localisation", value: listing.city },
    { label: "Discipline", value: specialtyLabel(listing.specialty) },
  ].filter((fact) => fact.value);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-8 sm:py-10">
      <header className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <BackLink href="/listings">Annonces</BackLink>
          <span className="text-xs text-muted">
            {formatListingAge(listing)}
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                listing.status === "OPEN"
                  ? "border-border bg-primary-container text-on-primary-container"
                  : listing.status === "FILLED"
                    ? "border-transparent bg-success/15 text-success"
                    : listing.status === "CANCELLED"
                      ? "border-transparent bg-danger/15 text-danger"
                      : "border-border bg-surface-3 text-muted"
              }`}
            >
              {status.label}
            </Badge>
            {listing.urgent && <Pill tone="danger">Urgent</Pill>}
          </div>
          <h1 className="text-display-sm text-balance md:text-display">
            {listing.title}
          </h1>
          {identity ? <p className="text-sm text-muted">{identity}</p> : null}
        </div>
      </header>

      <ListingGallery photos={photos} />

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        {/* The reading column: what the posting and the practice are. */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          {listing.description ? (
            <section
              aria-labelledby="post-heading"
              className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-7"
            >
              <h2 id="post-heading" className="text-headline-md">
                Le poste
              </h2>
              <p className="text-sm leading-relaxed whitespace-pre-line text-muted">
                {listing.description}
              </p>
            </section>
          ) : null}

          {practiceFacts.length > 0 ? (
            <section
              aria-labelledby="practice-heading"
              className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-7"
            >
              <h2 id="practice-heading" className="text-headline-md">
                Le cabinet
              </h2>
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {practiceFacts.map((fact) => (
                  <div
                    key={fact.label}
                    className="flex flex-col gap-1 rounded-lg bg-surface-2 p-4"
                  >
                    <dt className="text-label-sm tracking-wider text-muted uppercase">
                      {fact.label}
                    </dt>
                    <dd className="text-sm text-foreground">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
        </div>

        {/* The decision column, sticky beside the reading one. */}
        <aside className="lg:sticky lg:top-8 lg:col-span-5">
          <div className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-6">
            <div className="flex flex-col gap-3.5 rounded-lg bg-surface-2 p-4">
              <FactRow label="Période">
                <span className="font-mono text-mono-md text-foreground tabular-nums">
                  {listing.dateRange}
                </span>
              </FactRow>
              <FactRow label="Durée">
                <span className="text-title-lg text-foreground tabular-nums">
                  {formatDurationDays(listing.startDate, listing.endDate)}
                </span>
              </FactRow>
              <div className="flex flex-col gap-2 pt-1">
                <FactRow label="Places">
                  <span className="font-mono text-mono-md text-foreground tabular-nums">
                    {listing.applicationsCount}
                    {max ? ` / ${max}` : ""} candidat
                    {plural(max ?? listing.applicationsCount)}
                  </span>
                </FactRow>
                {max ? (
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: `${percentOf(listing.applicationsCount, max, true)}%`,
                      }}
                    />
                  </div>
                ) : null}
              </div>
            </div>

            {apply}
          </div>
        </aside>
      </div>
    </div>
  );
}
