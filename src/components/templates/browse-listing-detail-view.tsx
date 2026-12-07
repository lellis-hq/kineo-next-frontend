import type { ReactNode } from "react";
import { Badge } from "@/components/atoms/badge";
import { ClockIcon, LayersIcon, MapPinIcon } from "@/components/atoms/icons";
import { BackLink } from "@/components/molecules/back-link";
import { PhotoStrip } from "@/components/molecules/photo-strip";
import { SpecialtyIcon } from "@/components/molecules/specialty-icon";
import { fileUrl } from "@/lib/files";
import { formatDurationDays } from "@/lib/format";
import {
  type BrowseListingDetail,
  formatListingAge,
  LISTING_STATUS_META,
  specialtyLabel,
} from "@/lib/listings";
import type { ApiStoredFile } from "@/lib/types/api";

/** A section's quiet heading, above its content. */
function SectionLabel({ children }: { children: ReactNode }) {
  return <h2 className="text-label-lg text-faint">{children}</h2>;
}

/** One scannable fact of the hairline facts band. */
function FactCell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="bg-surface px-5 py-4">
      <p className="text-label-sm text-faint">{label}</p>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

/**
 * One posting as the replacement doctor reads it, in the order a candidate
 * decides: the identity, the facts that screen the posting at a glance, the
 * apply card beside the content (sticky from `lg`, first on a phone), then
 * the long-form details. `apply` is the server page's: who may apply is
 * decided there, and every reader gets a card.
 */
export function BrowseListingDetailView({
  listing,
  photos,
  apply,
}: {
  listing: BrowseListingDetail;
  photos: ApiStoredFile[];
  /** The apply card matched to the reader; the server page never leaves it empty. */
  apply: ReactNode;
}) {
  const status = LISTING_STATUS_META[listing.status];
  const max = listing.maxApplications;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <BackLink href="/listings">Annonces</BackLink>

      <header className="mt-8 flex flex-col sm:mt-10">
        <div className="flex flex-wrap items-center gap-3">
          {listing.urgent && (
            <Badge tone="danger" size="md">
              Urgent
            </Badge>
          )}
          <Badge tone={status.tone} size="md">
            {status.label}
          </Badge>
        </div>

        <h1 className="mt-4 max-w-3xl text-headline sm:text-display">
          {listing.title}
        </h1>

        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted">
          <span className="flex items-center gap-2">
            <SpecialtyIcon
              specialty={listing.specialty}
              className="size-4 shrink-0"
            />
            {specialtyLabel(listing.specialty)}
          </span>
          {listing.practiceName && (
            <span className="flex items-center gap-2">
              <LayersIcon className="size-4 shrink-0" />
              {listing.practiceName}
            </span>
          )}
          {listing.city && (
            <span className="flex items-center gap-2">
              <MapPinIcon className="size-4 shrink-0" />
              {listing.city}
            </span>
          )}
          <span className="flex items-center gap-2 text-faint">
            <ClockIcon className="size-4 shrink-0" />
            {formatListingAge(listing)}
          </span>
        </div>
      </header>

      <div className="mt-8 grid gap-px overflow-hidden rounded-card border border-border bg-border sm:mt-10 sm:grid-cols-3">
        <FactCell label="Période">
          <p className="font-mono text-sm text-foreground">
            {listing.dateRange}
          </p>
        </FactCell>
        <FactCell label="Durée">
          <p className="text-sm font-medium text-foreground">
            {formatDurationDays(listing.startDate, listing.endDate)}
          </p>
        </FactCell>
        <FactCell label="Candidats">
          <p className="flex items-center gap-2 text-sm font-medium text-foreground tabular-nums">
            {listing.applicationsCount}
            {max ? (
              <>
                <span className="text-muted">/ {max}</span>
                <span className="h-1 w-12 shrink-0 overflow-hidden rounded-full bg-border-strong">
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{
                      width: `${Math.min(100, Math.round((listing.applicationsCount / max) * 100))}%`,
                    }}
                  />
                </span>
              </>
            ) : null}
          </p>
        </FactCell>
      </div>

      <div className="mt-10 grid items-start gap-8 sm:mt-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
        <div className="order-2 flex min-w-0 flex-col gap-12 sm:gap-14 lg:order-1">
          {listing.description && (
            <section>
              <SectionLabel>Le poste</SectionLabel>
              <p className="mt-3 max-w-3xl text-sm leading-7 whitespace-pre-line text-foreground/85">
                {listing.description}
              </p>
            </section>
          )}

          {photos.length > 0 && (
            <section>
              <SectionLabel>Le cabinet</SectionLabel>
              <PhotoStrip
                className="mt-4 gap-3 sm:grid-cols-2"
                photos={photos.map((photo) => ({
                  id: photo.id,
                  url: fileUrl(photo.id),
                  originalName: photo.originalName,
                }))}
                emptyLabel=""
              />
            </section>
          )}
        </div>

        <div className="order-1 lg:order-2 lg:sticky lg:top-24">{apply}</div>
      </div>
    </div>
  );
}
