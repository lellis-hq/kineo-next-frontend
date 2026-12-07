"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SearchIcon } from "@/components/atoms/icons";
import { EmptyState } from "@/components/molecules/empty-state";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { Pagination } from "@/components/molecules/pagination";
import { CandidateDrawer } from "@/components/organisms/candidate-drawer";
import type { ListingAction } from "@/components/organisms/listing-actions";
import {
  ListingInspector,
  OfferListRow,
} from "@/components/organisms/listing-inspector";
import { errorMessage } from "@/lib/api-errors";
import { fetchListingImages } from "@/lib/files";
import { plural } from "@/lib/format";
import { useListingAction } from "@/lib/hooks/use-listing-action";
import { SITE_SHELL } from "@/lib/layout";
import {
  ACTION_SUCCESS,
  acceptReceivedApplication,
  fetchListingApplications,
  type ListingStatusCounts,
  type ListingsFilter,
  listingFilterBuckets,
  type MyListing,
  markApplicationViewed,
  type ReceivedApplication,
  recruitingCount,
  rejectReceivedApplication,
  shortlistReceivedApplication,
} from "@/lib/listings";
import {
  MY_LISTINGS_PAGE_SIZE_CHOICES,
  type MyListingsPageSize,
} from "@/lib/page-size";
import type { ApiStoredFile } from "@/lib/types/api";

const CANDIDATES_LIMIT = 50;

export interface MyListingsViewProps {
  listings: MyListing[];
  counts: ListingStatusCounts;
  currentFilter: ListingsFilter;
  onFilterChange: (filter: ListingsFilter) => void;
  urgentOnly: boolean;
  onUrgentToggle: () => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPrefetchPage?: (page: number) => void;
  pageSize: MyListingsPageSize;
  onPageSizeChange: (size: MyListingsPageSize) => void;
  loading: boolean;
  /** Refetches the listing page after a decision touched its counters. */
  onRefresh: () => void;
}

/**
 * The pilotage view: the offers on the left as a selectable list, the selected
 * offer's facts and its candidate flow on the right, and the full dossier of a
 * candidate in a drawer above it all.
 */
export function MyListingsView({
  listings,
  counts,
  currentFilter,
  onFilterChange,
  urgentOnly,
  onUrgentToggle,
  page,
  totalPages,
  onPageChange,
  onPrefetchPage,
  pageSize,
  onPageSizeChange,
  loading,
  onRefresh,
}: MyListingsViewProps) {
  const buckets = listingFilterBuckets(counts);

  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    listings[0]?.id ?? null,
  );
  const [candidates, setCandidates] = useState<ReceivedApplication[]>([]);
  const [candidatesLoading, setCandidatesLoading] = useState(true);
  const [candidatesError, setCandidatesError] = useState<string | null>(null);
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [photos, setPhotos] = useState<ApiStoredFile[]>([]);
  const [photosLoading, setPhotosLoading] = useState(false);
  const [asking, setAsking] = useState<ListingAction | null>(null);

  const visibleListings = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return listings;
    return listings.filter((listing) =>
      listing.title.toLowerCase().includes(needle),
    );
  }, [listings, query]);

  useEffect(() => {
    if (selectedId !== null && listings.some((l) => l.id === selectedId)) {
      return;
    }
    setSelectedId(visibleListings[0]?.id ?? listings[0]?.id ?? null);
  }, [listings, visibleListings, selectedId]);

  const loadCandidates = useCallback(() => {
    if (!selectedId) return;
    let cancelled = false;
    setCandidatesLoading(true);
    setCandidatesError(null);
    fetchListingApplications(selectedId, { limit: CANDIDATES_LIMIT })
      .then((data) => {
        if (!cancelled) setCandidates(data.applications);
      })
      .catch((error: unknown) => {
        if (!cancelled) setCandidatesError(errorMessage(error));
      })
      .finally(() => {
        if (!cancelled) setCandidatesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  useEffect(() => loadCandidates(), [loadCandidates]);

  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    setPhotosLoading(true);
    setAsking(null);
    fetchListingImages(selectedId)
      .then((files) => {
        if (!cancelled) setPhotos(files);
      })
      .catch(() => {
        if (!cancelled) setPhotos([]);
      })
      .finally(() => {
        if (!cancelled) setPhotosLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const reloadPhotos = useCallback(async () => {
    if (!selectedId) return;
    try {
      setPhotos(await fetchListingImages(selectedId));
    } catch {
      setPhotos([]);
    }
  }, [selectedId]);

  const refreshAfterAction = useCallback(async () => {
    onRefresh();
    loadCandidates();
    await reloadPhotos();
    return null;
  }, [loadCandidates, onRefresh, reloadPhotos]);

  const listingAction = useListingAction({
    refresh: refreshAfterAction,
    onSettled: () => undefined,
  });

  const selectedListing = useMemo(
    () => listings.find((l) => l.id === selectedId) ?? null,
    [listings, selectedId],
  );
  const drawerApplication = drawerId
    ? (candidates.find((c) => c.id === drawerId) ?? null)
    : null;

  const refreshCandidates = useCallback(() => {
    loadCandidates();
  }, [loadCandidates]);

  const openDossier = useCallback((application: ReceivedApplication) => {
    setDrawerId(application.id);
    if (application.viewed) return;
    markApplicationViewed(application.id)
      .then(() => {
        setCandidates((current) =>
          current.map((entry) =>
            entry.id === application.id ? { ...entry, viewed: true } : entry,
          ),
        );
      })
      .catch(() => undefined);
  }, []);

  const runDecision = useCallback(
    async (action: () => Promise<void>): Promise<void> => {
      setBusy(true);
      setActionError(null);
      try {
        await action();
        refreshCandidates();
        onRefresh();
      } catch (error) {
        setActionError(errorMessage(error));
      } finally {
        setBusy(false);
      }
    },
    [onRefresh, refreshCandidates],
  );

  const handleShortlist = useCallback(
    (application: ReceivedApplication) =>
      runDecision(() => shortlistReceivedApplication(application.id)),
    [runDecision],
  );

  const handleAccept = useCallback(
    (application: ReceivedApplication) =>
      runDecision(() => acceptReceivedApplication(application.id)),
    [runDecision],
  );

  const handleReject = useCallback(
    (application: ReceivedApplication) =>
      runDecision(() => rejectReceivedApplication(application.id, undefined)),
    [runDecision],
  );

  const activeCount = recruitingCount(counts);
  const subtitle = `${counts.total} annonce${plural(counts.total)} · ${activeCount} en recherche active`;

  return (
    <div className={`${SITE_SHELL} flex flex-col gap-8 py-4 lg:py-6`}>
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <h1 className="text-display-sm sm:text-display">Mes annonces</h1>
          <p className="text-muted">{subtitle}</p>
        </div>
        <Link
          href="/listings/new"
          className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Publier une annonce
        </Link>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        {buckets.map((bucket) => {
          const active = currentFilter === bucket.id;
          return (
            <button
              key={bucket.id}
              type="button"
              aria-pressed={active}
              onClick={() => onFilterChange(bucket.id)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-surface-2 text-muted hover:text-foreground"
              }`}
            >
              {bucket.label}
              <span className="ml-1.5 font-data text-xs tabular-nums">
                {bucket.count}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          aria-pressed={urgentOnly}
          onClick={onUrgentToggle}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            urgentOnly
              ? "bg-primary text-primary-foreground"
              : "border border-border bg-surface-2 text-muted hover:text-foreground"
          }`}
        >
          Urgentes
        </button>

        <div className="relative ml-auto w-full sm:w-64">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher une annonce"
            aria-label="Rechercher une annonce"
            className="field-input rounded-full pl-10"
          />
        </div>
      </div>

      {counts.total === 0 ? (
        <EmptyState
          fill
          title="Aucune annonce publiée"
          description="Vous n'avez pas encore d'annonce de remplacement. Publiez-en une pour recevoir des candidatures."
          actionLabel="Publier une annonce"
          actionHref="/listings/new"
        />
      ) : visibleListings.length === 0 ? (
        <EmptyState
          fill
          title="Aucune annonce ne correspond"
          description={
            urgentOnly
              ? "Aucune annonce urgente dans cette catégorie. Retirez le filtre « Urgentes » pour voir les autres."
              : "Ajustez la recherche ou le filtre pour retrouver vos annonces."
          }
          actionLabel={urgentOnly ? "Retirer le filtre Urgentes" : undefined}
          onAction={urgentOnly ? onUrgentToggle : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <nav
            aria-label="Vos annonces"
            className="h-fit overflow-hidden rounded-card border border-border bg-surface-2 lg:col-span-4"
          >
            <div className="divide-y divide-border">
              {visibleListings.map((listing) => (
                <OfferListRow
                  key={listing.id}
                  listing={listing}
                  selected={listing.id === selectedId}
                  onSelect={() => setSelectedId(listing.id)}
                />
              ))}
            </div>
          </nav>

          <div className="min-w-0 lg:col-span-8">
            {selectedListing && (
              <ListingInspector
                listing={selectedListing}
                candidates={candidates}
                candidatesLoading={candidatesLoading}
                candidatesError={candidatesError}
                onRetryCandidates={refreshCandidates}
                photos={photos}
                photosLoading={photosLoading}
                busy={busy}
                acting={listingAction.actingId === selectedListing.id}
                asking={asking}
                onAsk={setAsking}
                onCloseListing={() =>
                  listingAction.run(
                    selectedListing.id,
                    "close",
                    ACTION_SUCCESS.close,
                  )
                }
                onCancelListing={() =>
                  listingAction.run(
                    selectedListing.id,
                    "cancel",
                    ACTION_SUCCESS.cancel,
                  )
                }
                listingFeedback={
                  listingAction.feedback?.listingId === selectedListing.id
                    ? listingAction.feedback.message
                    : undefined
                }
                listingActionError={
                  listingAction.error?.listingId === selectedListing.id
                    ? listingAction.error.message
                    : undefined
                }
                onOpenDossier={openDossier}
                onShortlist={handleShortlist}
                onReject={handleReject}
              />
            )}
            {actionError && (
              <InlineAlert as="p" tone="danger" className="mt-4">
                {actionError}
              </InlineAlert>
            )}
          </div>
        </div>
      )}

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
        onPrefetch={onPrefetchPage}
        pageSize={pageSize}
        onPageSizeChange={onPageSizeChange}
        choices={MY_LISTINGS_PAGE_SIZE_CHOICES}
        loading={loading}
      />

      {drawerApplication && selectedListing && (
        <CandidateDrawer
          application={drawerApplication}
          listing={{
            title: selectedListing.title,
            dateRange: selectedListing.dateRange,
          }}
          onClose={() => setDrawerId(null)}
          onShortlist={() => handleShortlist(drawerApplication)}
          onAccept={() => handleAccept(drawerApplication)}
          onReject={() => handleReject(drawerApplication)}
        />
      )}
    </div>
  );
}
