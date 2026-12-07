import type { ReactNode } from "react";
import { Badge } from "@/components/atoms/badge";
import {
  CalendarIcon,
  ClockIcon,
  LayersIcon,
  MapPinIcon,
} from "@/components/atoms/icons";
import { BackLink } from "@/components/molecules/back-link";
import { PhotoStrip } from "@/components/molecules/photo-strip";
import { SpecialtyIcon } from "@/components/molecules/specialty-icon";
import { fileUrl } from "@/lib/files";
import { formatDurationDays } from "@/lib/format";
import {
  type BrowseListingDetail,
  formatCapacity,
  formatListingAge,
  LISTING_STATUS_META,
  specialtyLabel,
} from "@/lib/listings";
import type { ApiStoredFile } from "@/lib/types/api";

/** A section's quiet heading, above its content. */
function SectionLabel({ children }: { children: ReactNode }) {
  return <h2 className="text-label-lg text-faint">{children}</h2>;
}

/**
 * One posting as the replacement doctor reads it: a calm, single reading
 * column — identity, then the period, the job, the practice — closing on the
 * apply band, which the server page provides matched to the reader.
 */
export function BrowseListingDetailView({
  listing,
  photos,
  apply,
}: {
  listing: BrowseListingDetail;
  photos: ApiStoredFile[];
  /** The apply band matched to the reader; nothing renders for a practice. */
  apply: ReactNode;
}) {
  const status = LISTING_STATUS_META[listing.status];
  const capacity =
    formatCapacity(listing.applicationsCount, listing.maxApplications) ??
    `${listing.applicationsCount} candidat${listing.applicationsCount > 1 ? "s" : ""}`;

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

      <hr className="mt-10 border-t" />

      <div className="mt-10 flex flex-col gap-12 sm:mt-12 sm:gap-14">
        <section>
          <SectionLabel>Période</SectionLabel>
          <p className="mt-3 flex items-center gap-3 font-mono text-title-lg text-foreground">
            <CalendarIcon className="size-4 shrink-0 text-muted" />
            {listing.dateRange}
          </p>
          <p className="mt-2 text-sm text-muted">
            {formatDurationDays(listing.startDate, listing.endDate)} ·{" "}
            {capacity}
          </p>
        </section>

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

      {apply}
    </div>
  );
}
