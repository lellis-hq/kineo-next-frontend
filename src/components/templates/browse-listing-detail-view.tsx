import Image from "next/image";
import type { ReactNode } from "react";
import { Badge } from "@/components/atoms/badge";
import { MapPinIcon } from "@/components/atoms/icons";
import { BackLink } from "@/components/molecules/back-link";
import { MapPaper, type MapPaperPin } from "@/components/molecules/map-paper";
import { Panel } from "@/components/molecules/panel";
import { PhotoStrip } from "@/components/molecules/photo-strip";
import { SpecialtyIcon } from "@/components/molecules/specialty-icon";
import { fileUrl } from "@/lib/files";
import { formatDurationDays, percentOf } from "@/lib/format";
import { SITE_SHELL } from "@/lib/layout";
import {
  type BrowseListingDetail,
  formatListingAge,
  LISTING_STATUS_META,
  specialtyLabel,
} from "@/lib/listings";
import type { ApiStoredFile } from "@/lib/types/api";

/** The posting's pin: the paper is a still, so the spot is symbolic. */
const PIN: readonly MapPaperPin[] = [{ x: 46, y: 50, active: true }];

/** One KPI of the posting, in the design system's dashboard style. */
function StatTile({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-card border border-border bg-surface px-5 py-4 shadow-[var(--shadow-card)]">
      <p className="text-label-sm text-muted">{label}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}

/**
 * One posting as the replacement doctor reads it. Unlike the practice's own
 * screens, the page leads with a full-width hero — cover, identity and the
 * apply surface together — then a band of KPI tiles, then the long-form
 * content beside the place. `apply` is the server page's: who may apply is
 * decided there.
 */
export function BrowseListingDetailView({
  listing,
  photos,
  apply,
}: {
  listing: BrowseListingDetail;
  photos: ApiStoredFile[];
  /** The apply node matched to the reader; nothing renders for a practice. */
  apply: ReactNode;
}) {
  const status = LISTING_STATUS_META[listing.status];
  const place = [listing.practiceName, listing.city]
    .filter(Boolean)
    .join(" · ");
  const [cover, ...restPhotos] = photos;

  return (
    <div className={`${SITE_SHELL} flex flex-col gap-4 py-4 lg:py-6`}>
      <BackLink href="/listings">Annonces</BackLink>

      <section className="overflow-hidden rounded-card border border-border bg-surface shadow-[var(--shadow-card)] lg:grid lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex min-w-0 flex-col gap-3 p-5 sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-center gap-2">
            {listing.urgent && (
              <Badge tone="danger" size="md">
                Urgent
              </Badge>
            )}
            <Badge tone={status.tone} size="md">
              {status.label}
            </Badge>
          </div>

          <h1 className="text-display-sm sm:text-headline">{listing.title}</h1>

          <div className="flex flex-col gap-1.5 text-sm">
            <p className="flex items-center gap-2 text-foreground/85">
              <SpecialtyIcon
                specialty={listing.specialty}
                className="size-4 shrink-0 text-muted"
              />
              {specialtyLabel(listing.specialty)}
            </p>
            {place && (
              <p className="flex items-center gap-2 text-muted">
                <MapPinIcon className="size-4 shrink-0" />
                {place}
              </p>
            )}
            <p className="text-2xs text-faint">{formatListingAge(listing)}</p>
          </div>

          {apply ? (
            <section
              aria-label="Candidature"
              className="mt-2 rounded-card border border-primary/40 bg-primary-container p-5 lg:mt-auto"
            >
              <h2 className="text-title-lg text-on-primary-container">
                Candidature
              </h2>
              <div className="mt-3">{apply}</div>
            </section>
          ) : null}
        </div>

        <div className="relative h-52 sm:h-64 lg:h-full">
          {cover ? (
            <Image
              src={fileUrl(cover.id)}
              alt={cover.originalName}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 24rem"
              className="object-cover"
            />
          ) : (
            <MapPaper pins={PIN} className="absolute inset-0 rounded-none">
              {listing.city && (
                <span className="absolute top-1/2 left-[46%] ml-5 -translate-y-1/2 rounded-control bg-map-card px-3 py-2 shadow-[0_4px_16px_rgb(22_21_15/0.2)]">
                  <span className="block text-xs font-medium whitespace-nowrap text-map-ink">
                    {listing.city}
                  </span>
                  <span className="block text-[0.625rem] whitespace-nowrap text-map-muted">
                    {listing.practiceName}
                  </span>
                </span>
              )}
            </MapPaper>
          )}
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Période">
          <p className="font-mono text-control break-words text-foreground">
            {listing.dateRange}
          </p>
          <p className="mt-1 text-2xs text-muted">
            {formatDurationDays(listing.startDate, listing.endDate)}
          </p>
        </StatTile>

        <StatTile label="Candidats">
          <p className="flex items-baseline gap-1.5 font-display text-headline-md tabular-nums">
            {listing.applicationsCount}
            {listing.maxApplications ? (
              <span className="text-sm font-medium text-muted">
                / {listing.maxApplications}
              </span>
            ) : null}
          </p>
          {listing.maxApplications ? (
            <span className="mt-2 block h-1 overflow-hidden rounded-full bg-border-strong">
              <span
                className="block h-full rounded-full bg-primary"
                style={{
                  width: `${percentOf(listing.applicationsCount, listing.maxApplications, true)}%`,
                }}
              />
            </span>
          ) : null}
        </StatTile>

        <StatTile label="Durée">
          <p className="font-display text-headline-md">
            {formatDurationDays(listing.startDate, listing.endDate)}
          </p>
        </StatTile>

        <StatTile label="Spécialité">
          <p className="flex items-center gap-2 font-display text-headline-md">
            <SpecialtyIcon
              specialty={listing.specialty}
              className="size-5 shrink-0 text-muted"
            />
            {specialtyLabel(listing.specialty)}
          </p>
        </StatTile>
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex min-w-0 flex-col gap-3">
          <Panel title="Description">
            {listing.description ? (
              <p className="max-w-3xl text-sm leading-relaxed whitespace-pre-line text-foreground/85">
                {listing.description}
              </p>
            ) : (
              <p className="text-sm text-muted">
                Le cabinet n&apos;a pas ajouté de description.
              </p>
            )}
          </Panel>

          {restPhotos.length > 0 && (
            <Panel title="Photos">
              <PhotoStrip
                photos={restPhotos.map((photo) => ({
                  id: photo.id,
                  url: fileUrl(photo.id),
                  originalName: photo.originalName,
                }))}
                emptyLabel=""
              />
            </Panel>
          )}
        </div>

        {/* Without a cover the hero already shows the paper; no second map. */}
        {listing.city && cover && (
          <Panel title="Lieu" flush>
            <div className="px-2 pb-2">
              <MapPaper pins={PIN} className="h-64 lg:h-80">
                <span className="absolute top-1/2 left-[46%] ml-5 -translate-y-1/2 rounded-control bg-map-card px-3 py-2 shadow-[0_4px_16px_rgb(22_21_15/0.2)]">
                  <span className="block text-xs font-medium whitespace-nowrap text-map-ink">
                    {listing.city}
                  </span>
                  <span className="block text-[0.625rem] whitespace-nowrap text-map-muted">
                    {listing.practiceName}
                  </span>
                </span>
              </MapPaper>
            </div>
          </Panel>
        )}
      </div>
    </div>
  );
}
