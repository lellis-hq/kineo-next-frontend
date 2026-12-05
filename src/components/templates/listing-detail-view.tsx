"use client";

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
import { ReceivedApplicationsPanel } from "@/components/organisms/received-applications-panel";
import { BOARD_SHELL } from "@/lib/layout";
import {
  LISTING_STATUS_META,
  type ListingApplicationsData,
  type MyListing,
  RECRUITING_STATUSES,
  type ReceivedApplication,
  type ReceivedApplicationsFilter,
} from "@/lib/listings";
import type { ApiStoredFile } from "@/lib/types/api";

export interface ListingDetailViewProps {
  listing: MyListing;
  photos: ApiStoredFile[];
  received: ListingApplicationsData;
  receivedFilter: ReceivedApplicationsFilter;
  onReceivedFilterChange: (filter: ReceivedApplicationsFilter) => void;
  onPageChange: (page: number) => void;
  onPrefetchPage?: (page: number) => void;
  loading: boolean;
  acting: boolean;
  error?: string;
  feedback?: string;
  onClose: () => void;
  onCancel: () => void;
  /** Decisions on one received application — write then re-read in one call. */
  onApplicationViewed: (applicationId: string) => Promise<void>;
  onApplicationShortlist: (applicationId: string) => Promise<void>;
  onApplicationAccept: (applicationId: string) => Promise<void>;
  onApplicationReject: (
    applicationId: string,
    reason: string | undefined,
  ) => Promise<void>;
}

/** The decision callbacks one candidate's card needs. */
function actionsFor(
  application: ReceivedApplication,
  view: Pick<
    ListingDetailViewProps,
    | "onApplicationViewed"
    | "onApplicationShortlist"
    | "onApplicationAccept"
    | "onApplicationReject"
  >,
) {
  return {
    onMarkViewed: () => view.onApplicationViewed(application.id),
    onShortlist: () => view.onApplicationShortlist(application.id),
    onAccept: () => view.onApplicationAccept(application.id),
    onReject: (reason: string | undefined) =>
      view.onApplicationReject(application.id, reason),
  };
}

/**
 * The owner's page for one listing, as a console board: the take-down
 * actions beside the title, the posting and its recruiting down the rail,
 * and the candidates as a panel beside it. Phones get the candidates first.
 */
export function ListingDetailView({
  listing,
  photos,
  received,
  receivedFilter,
  onReceivedFilterChange,
  onPageChange,
  onPrefetchPage,
  loading,
  acting,
  error,
  feedback,
  onClose,
  onCancel,
  onApplicationViewed,
  onApplicationShortlist,
  onApplicationAccept,
  onApplicationReject,
}: ListingDetailViewProps) {
  const [asking, setAsking] = useState<ListingAction | null>(null);
  const status = LISTING_STATUS_META[listing.status];
  const recruiting = RECRUITING_STATUSES.has(listing.status);

  const actions = (application: ReceivedApplication) =>
    actionsFor(application, {
      onApplicationViewed,
      onApplicationShortlist,
      onApplicationAccept,
      onApplicationReject,
    });

  return (
    <div className={BOARD_SHELL}>
      <header className="flex flex-col gap-3 pt-2">
        <BackLink href="/listings/mine">Mes offres</BackLink>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="min-w-0 text-2xl leading-tight font-medium tracking-tight break-words sm:text-3xl">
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
                Cette annonce n&apos;est pas en diffusion : rien à clôturer ni à
                annuler.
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
          <ListingDetailRail listing={listing} counts={received.counts} />
          <Panel title="Photos de l'annonce">
            <PhotoUpload listingId={listing.id} initialPhotos={photos} />
          </Panel>
        </div>

        {/* The candidates are the page's job: first on a phone, beside from `lg`. */}
        <div className="order-1 flex min-w-0 flex-col gap-3 lg:order-2">
          <ReceivedApplicationsPanel
            listing={listing}
            received={received}
            filter={receivedFilter}
            onFilterChange={onReceivedFilterChange}
            onPageChange={onPageChange}
            onPrefetchPage={onPrefetchPage}
            loading={loading}
            actions={actions}
          />
        </div>
      </div>
    </div>
  );
}
