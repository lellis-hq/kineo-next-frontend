"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  PlusIcon,
  SearchIcon,
  SearchXIcon,
  ZapIcon,
} from "@/components/atoms/icons";
import { SelectPill } from "@/components/atoms/select-pill";
import { Skeleton } from "@/components/atoms/skeleton";
import { CompactPager } from "@/components/molecules/compact-pager";
import { EmptyState } from "@/components/molecules/empty-state";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { OfferListRow } from "@/components/molecules/offer-list-row";
import { CandidateDrawer } from "@/components/organisms/candidate-drawer";
import type { ListingAction } from "@/components/organisms/listing-actions";
import { ListingFormDrawer } from "@/components/organisms/listing-form-drawer";
import { ListingInspector } from "@/components/organisms/listing-inspector";
import { errorMessage } from "@/lib/api-errors";
import { plural } from "@/lib/format";
import { useCandidateDecisions } from "@/lib/hooks/use-candidate-decisions";
import { useListingAction } from "@/lib/hooks/use-listing-action";
import { useListingPhotos } from "@/lib/hooks/use-listing-photos";
import { SITE_SHELL } from "@/lib/layout";
import {
  ACTION_SUCCESS,
  deleteListing,
  type ListingStatusCounts,
  type ListingsFilter,
  listingFilterBuckets,
  type MyListing,
  PILOTAGE_SORT_OPTIONS,
  type PilotageSortKey,
  publishListing,
  recruitingCount,
  searchListings,
  sortPilotageListings,
} from "@/lib/listings";
import type { MyListingsPageSize } from "@/lib/page-size";
import { fetchMyPractices, type MyPractice } from "@/lib/practices";

type FormMode =
  | { kind: "create" }
  | { kind: "edit"; listing: MyListing }
  | null;

export interface MyListingsViewProps {
  listings: MyListing[];
  counts: ListingStatusCounts;
  currentFilter: ListingsFilter;
  onFilterChange: (filter: ListingsFilter) => void;
  urgentOnly: boolean;
  onUrgentToggle: () => void;
  page: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPrefetchPage?: (page: number) => void;
  pageSize: MyListingsPageSize;
  onPageSizeChange: (size: MyListingsPageSize) => void;
  loading: boolean;
  /** Refetches the listing page after any write touched it. */
  onRefresh: () => void;
}

/**
 * The one page that manages the user's postings: the offers on the left as a
 * selectable list, the selected offer's whole lifecycle and candidate flow in
 * the inspector, and the create/edit form as a drawer above it all. The
 * candidate flow and the photos live in their own hooks; the search and sort
 * of the list in the listings domain.
 */
export function MyListingsView({
  listings,
  counts,
  currentFilter,
  onFilterChange,
  urgentOnly,
  onUrgentToggle,
  page,
  total,
  totalPages,
  onPageChange,
  pageSize,
  onPageSizeChange: _onPageSizeChange,
  loading,
  onRefresh,
}: MyListingsViewProps) {
  const buckets = listingFilterBuckets(counts);

  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<PilotageSortKey>("recent");
  const [selectedId, setSelectedId] = useState<string | null>(
    listings[0]?.id ?? null,
  );
  const [asking, setAsking] = useState<ListingAction | null>(null);
  const [formMode, setFormMode] = useState<FormMode>(null);
  // Below `lg` the inspector sits under the whole list: follow the selection.
  // The ref starts on the initial selection, so a page load never scrolls.
  const inspectorRef = useRef<HTMLDivElement>(null);
  const followedIdRef = useRef<string | null>(listings[0]?.id ?? null);

  useEffect(() => {
    if (!selectedId || followedIdRef.current === selectedId) return;
    followedIdRef.current = selectedId;
    if (window.matchMedia("(min-width: 1024px)").matches) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    inspectorRef.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  }, [selectedId]);

  const [practices, setPractices] = useState<MyPractice[]>([]);
  const [lifecyclePending, setLifecyclePending] = useState(false);
  const [lifecycleError, setLifecycleError] = useState<string | null>(null);

  const visibleListings = useMemo(
    () => sortPilotageListings(searchListings(listings, query), sortKey),
    [listings, query, sortKey],
  );

  const selectListing = useCallback((id: string | null) => {
    setSelectedId(id);
    setAsking(null);
    setLifecycleError(null);
  }, []);

  useEffect(() => {
    if (
      selectedId !== null &&
      visibleListings.some((listing) => listing.id === selectedId)
    ) {
      return;
    }
    selectListing(visibleListings[0]?.id ?? null);
  }, [visibleListings, selectedId, selectListing]);

  const {
    photos,
    loading: photosLoading,
    reload: reloadPhotos,
  } = useListingPhotos(selectedId);

  const {
    candidates,
    loading: candidatesLoading,
    error: candidatesError,
    counts: candidateCounts,
    refresh: refreshCandidates,
    busyId,
    actionError,
    drawerApplication,
    openDossier,
    closeDossier,
    shortlist,
    accept,
    reject,
    reopen,
    cancelPlacement,
  } = useCandidateDecisions({ listingId: selectedId, onRefresh });

  const refreshAfterAction = useCallback(async () => {
    onRefresh();
    refreshCandidates();
    await reloadPhotos();
    return null;
  }, [onRefresh, refreshCandidates, reloadPhotos]);

  const listingAction = useListingAction({
    refresh: refreshAfterAction,
    onSettled: () => undefined,
  });

  const selectedListing = useMemo(
    () => listings.find((l) => l.id === selectedId) ?? null,
    [listings, selectedId],
  );

  const openForm = useCallback(
    async (mode: FormMode) => {
      if (mode?.kind === "create" && practices.length === 0) {
        try {
          setPractices(await fetchMyPractices());
        } catch {
          setPractices([]);
        }
      }
      setFormMode(mode);
    },
    [practices.length],
  );

  const handlePublish = useCallback(async () => {
    if (!selectedListing) return;
    setLifecyclePending(true);
    setLifecycleError(null);
    try {
      await publishListing(selectedListing.id);
      onRefresh();
    } catch (error) {
      setLifecycleError(errorMessage(error));
    } finally {
      setLifecyclePending(false);
    }
  }, [onRefresh, selectedListing]);

  const handleDelete = useCallback(async () => {
    if (!selectedListing) return;
    if (!window.confirm("Supprimer définitivement ce brouillon ?")) return;
    setLifecyclePending(true);
    setLifecycleError(null);
    try {
      await deleteListing(selectedListing.id);
      onRefresh();
    } catch (error) {
      setLifecycleError(errorMessage(error));
    } finally {
      setLifecyclePending(false);
    }
  }, [onRefresh, selectedListing]);

  const activeCount = recruitingCount(counts);
  const draftCount = counts.DRAFT ?? 0;
  const subtitleParts = [
    `${activeCount} en recherche active`,
    ...(draftCount > 0 ? [`${draftCount} brouillon${plural(draftCount)}`] : []),
  ];
  const subtitle = subtitleParts.join(" · ");

  return (
    <div className={`${SITE_SHELL} flex flex-col gap-6 py-4 lg:py-6`}>
      <header className="flex flex-col gap-4 border-b border-border pb-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1">
            <h1 className="text-balance text-display-sm sm:text-display">
              Mes annonces
            </h1>
            <p className="text-sm text-muted">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => void openForm({ kind: "create" })}
            className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            <PlusIcon aria-hidden="true" className="size-4" />
            Nouvelle annonce
          </button>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {buckets.map((bucket) => {
              const active = currentFilter === bucket.id;
              return (
                <button
                  key={bucket.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onFilterChange(bucket.id)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-surface-2 text-muted hover:text-foreground"
                  }`}
                >
                  {bucket.label} ({bucket.count})
                </button>
              );
            })}

            <button
              type="button"
              aria-pressed={urgentOnly}
              onClick={onUrgentToggle}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                urgentOnly
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-surface-2 text-muted hover:text-foreground"
              }`}
            >
              <ZapIcon
                aria-hidden="true"
                className={`size-3.5 ${urgentOnly ? "" : "text-warning"}`}
              />
              Urgentes
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <SelectPill
              label="Tri :"
              ariaLabel="Trier les annonces"
              value={sortKey}
              onChange={(next) => setSortKey(next as PilotageSortKey)}
              options={PILOTAGE_SORT_OPTIONS}
            />
          </div>
        </div>
      </header>

      {counts.total === 0 ? (
        <EmptyState
          fill
          title="Aucune annonce publiée"
          description="Vous n'avez pas encore d'annonce de remplacement. Créez-en une pour recevoir des candidatures."
          actionLabel="Nouvelle annonce"
          onAction={() => void openForm({ kind: "create" })}
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-3 lg:col-span-4">
            <div className="relative w-full">
              <SearchIcon
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher une annonce..."
                aria-label="Rechercher par titre"
                className="field-input w-full rounded-full py-2 pl-10 pr-4"
              />
            </div>

            <div className="flex flex-col gap-3">
              {loading ? (
                <div className="flex flex-col gap-3" aria-hidden="true">
                  {[0, 1, 2].map((row) => (
                    <Skeleton key={row} className="h-28 bg-surface-2/60" />
                  ))}
                </div>
              ) : visibleListings.length === 0 ? (
                <div className="flex flex-col items-center gap-3 p-8 text-center">
                  <SearchXIcon
                    aria-hidden="true"
                    className="size-8 text-muted"
                  />
                  <p className="text-sm text-muted">Aucune annonce trouvée.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      if (urgentOnly) onUrgentToggle();
                      if (currentFilter !== "ALL") onFilterChange("ALL");
                    }}
                    className="rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
                  >
                    Réinitialiser
                  </button>
                </div>
              ) : (
                visibleListings.map((listing) => (
                  <OfferListRow
                    key={listing.id}
                    listing={listing}
                    selected={listing.id === selectedId}
                    onSelect={() => selectListing(listing.id)}
                  />
                ))
              )}
            </div>

            <CompactPager
              page={page}
              totalPages={totalPages}
              total={total}
              pageSize={pageSize}
              disabled={loading}
              onPageChange={onPageChange}
            />
          </div>

          <div
            ref={inspectorRef}
            className="min-w-0 scroll-mt-24 lg:col-span-8"
          >
            {loading ? (
              <div
                aria-hidden="true"
                className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-6 sm:p-8"
              >
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-10 w-2/3" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : selectedListing ? (
              <ListingInspector
                key={selectedListing.id}
                listing={selectedListing}
                candidates={candidates}
                candidatesLoading={candidatesLoading}
                candidatesError={candidatesError}
                candidateCounts={candidateCounts}
                onRetryCandidates={() => refreshCandidates()}
                photos={photos}
                photosLoading={photosLoading}
                busyId={busyId}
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
                onEdit={() =>
                  void openForm({
                    kind: "edit",
                    listing: selectedListing,
                  })
                }
                onPublish={() => void handlePublish()}
                onDelete={() => void handleDelete()}
                lifecyclePending={lifecyclePending}
                onOpenDossier={openDossier}
                onShortlist={shortlist}
                onAccept={accept}
                onReject={reject}
                onReopen={reopen}
                onCancelPlacement={cancelPlacement}
              />
            ) : (
              <EmptyState
                title="Aucune annonce sélectionnée"
                description="Choisissez une annonce dans la liste pour la gérer."
              />
            )}

            {(actionError || lifecycleError) && (
              <div className="mt-4 flex flex-col gap-2">
                {actionError && (
                  <InlineAlert as="p" tone="danger">
                    {actionError}
                  </InlineAlert>
                )}
                {lifecycleError && (
                  <InlineAlert as="p" tone="danger">
                    {lifecycleError}
                  </InlineAlert>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {formMode && (
        <ListingFormDrawer
          mode={formMode}
          practices={practices}
          onClose={() => setFormMode(null)}
          onSaved={(saved) => {
            setFormMode(null);
            onRefresh();
            if (saved) selectListing(saved.id);
          }}
        />
      )}

      {drawerApplication && selectedListing && (
        <CandidateDrawer
          application={drawerApplication}
          listing={{
            title: selectedListing.title,
            dateRange: selectedListing.dateRange,
          }}
          onClose={closeDossier}
          onShortlist={() => shortlist(drawerApplication)}
          onAccept={() => accept(drawerApplication)}
          onReject={(reason) => reject(drawerApplication, reason)}
          onReopen={() => reopen(drawerApplication)}
          onCancelPlacement={() => cancelPlacement(drawerApplication)}
        />
      )}
    </div>
  );
}
