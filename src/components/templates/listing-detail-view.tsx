"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/atoms/badge";
import { BackLink } from "@/components/molecules/back-link";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { Panel } from "@/components/molecules/panel";
import {
  type ListingAction,
  ListingActionButtons,
  ListingActionConfirm,
} from "@/components/organisms/listing-actions";
import { ListingDetailRail } from "@/components/organisms/listing-detail-rail";
import { PhotoUpload } from "@/components/organisms/photo-upload";
import { BOARD_SHELL } from "@/lib/layout";
import {
  LISTING_STATUS_META,
  type MyListing,
  RECRUITING_STATUSES,
  type ReceivedApplicationCounts,
} from "@/lib/listings";
import type { ApiStoredFile } from "@/lib/types/api";

export interface ListingDetailViewProps {
  listing: MyListing;
  counts: ReceivedApplicationCounts;
  photos: ApiStoredFile[];
  acting: boolean;
  error?: string;
  feedback?: string;
  onClose: () => void;
  onCancel: () => void;
}

/**
 * The owner's page for one listing, as a console board: the take-down actions
 * beside the title, the posting and its recruiting down the rail, and its
 * photos. The candidates themselves are managed from the pilotage at
 * `/listings/mine` — the link above the board leads there.
 */
export function ListingDetailView({
  listing,
  counts,
  photos,
  acting,
  error,
  feedback,
  onClose,
  onCancel,
}: ListingDetailViewProps) {
  const [asking, setAsking] = useState<ListingAction | null>(null);
  const status = LISTING_STATUS_META[listing.status];
  const recruiting = RECRUITING_STATUSES.has(listing.status);

  return (
    <div className={BOARD_SHELL}>
      <header className="flex flex-col gap-3 pt-2">
        <BackLink href="/listings/mine">Mes offres</BackLink>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="min-w-0 text-display-sm break-words sm:text-headline">
              {listing.title}
            </h1>
            <div className="flex items-center gap-2">
              {listing.urgent && (
                <Badge tone="danger" size="md">
                  Urgent
                </Badge>
              )}
              <Badge tone={status.tone} size="md">
                {status.label}
              </Badge>
            </div>
          </div>

          {/* Always drawn; disabled, with the reason, once out of circulation. */}
          <div className="flex shrink-0 flex-col gap-1.5 lg:items-end">
            <ListingActionButtons
              activeCount={listing.applicationsCount}
              acting={acting}
              available={recruiting}
              asking={asking}
              onAsk={setAsking}
              onClose={onClose}
              onCancel={onCancel}
            />
            {!recruiting && (
              <p className="text-xs text-muted">
                Cette annonce n&apos;est pas en diffusion : rien &agrave;
                cl&ocirc;turer ni &agrave; annuler.
              </p>
            )}
          </div>
        </div>
      </header>

      {recruiting && asking && (
        <ListingActionConfirm
          action={asking}
          activeCount={listing.applicationsCount}
          acting={acting}
          onConfirm={asking === "close" ? onClose : onCancel}
          onBack={() => setAsking(null)}
        />
      )}

      {(feedback || error) && (
        <div className="flex flex-col gap-2">
          {feedback && <InlineAlert tone="success">{feedback}</InlineAlert>}
          {error && (
            <InlineAlert as="p" tone="danger">
              {error}
            </InlineAlert>
          )}
        </div>
      )}

      <div className="grid items-start gap-3 lg:grid-cols-[22.5rem_minmax(0,1fr)]">
        {/* The posting's facts and photos: beside, from `lg`. */}
        <div className="order-2 flex flex-col gap-3 lg:order-1">
          <ListingDetailRail listing={listing} counts={counts} />
          <Panel title="Photos de l'annonce">
            <PhotoUpload listingId={listing.id} initialPhotos={photos} />
          </Panel>
        </div>

        {/* The candidates live in the pilotage; this page manages the posting. */}
        <div className="order-1 flex min-w-0 flex-col gap-3 lg:order-2">
          <Panel title="Candidats">
            <div className="flex flex-col gap-4">
              <p className="text-sm text-muted">
                {listing.applicationsCount === 0
                  ? "Aucune candidature reçue pour l'instant."
                  : `${listing.applicationsCount} candidature${listing.applicationsCount > 1 ? "s" : ""} en cours sur cette annonce.`}{" "}
                Les dossiers se consultent et les décisions se prennent depuis
                la vue pilotage.
              </p>
              <Link
                href="/listings/mine"
                className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                Gérer les candidats
              </Link>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
