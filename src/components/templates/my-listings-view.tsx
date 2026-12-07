"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  PlusIcon,
  SearchIcon,
} from "@/components/atoms/icons";
import { SelectPill } from "@/components/atoms/select-pill";
import { EmptyState } from "@/components/molecules/empty-state";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { CandidateDrawer } from "@/components/organisms/candidate-drawer";
import type { ListingAction } from "@/components/organisms/listing-actions";
import { ListingFormDrawer } from "@/components/organisms/listing-form-drawer";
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
  deleteListing,
  fetchListingApplications,
  type ListingStatusCounts,
  type ListingsFilter,
  listingFilterBuckets,
  type MyListing,
  markApplicationViewed,
  publishListing,
  type ReceivedApplication,
  recruitingCount,
  rejectReceivedApplication,
  shortlistReceivedApplication,
} from "@/lib/listings";
import type { MyListingsPageSize } from "@/lib/page-size";
import { fetchMyPractices, type MyPractice } from "@/lib/practices";
import type { ApiStoredFile } from "@/lib/types/api";

const CANDIDATES_LIMIT = 50;

type SortKey = "recent" | "urgent" | "start";

const SORT_OPTIONS = [
  { value: "recent", label: "Récent" },
  { value: "urgent", label: "Urgence" },
  { value: "start", label: "Début" },
] as const;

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
 * the inspector, and the create/edit form as a drawer above it all.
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
  pageSize,
  onPageSizeChange: _onPageSizeChange,
  loading,
  onRefresh,
}: MyListingsViewProps) {
  const buckets = listingFilterBuckets(counts);

  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("recent");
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
  const [formMode, setFormMode] = useState<FormMode>(null);
  const [practices, setPractices] = useState<MyPractice[]>([]);
  const [lifecyclePending, setLifecyclePending] = useState(false);
  const [lifecycleError, setLifecycleError] = useState<string | null>(null);

  const visibleListings = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matched = needle
      ? listings.filter((listing) =>
          listing.title.toLowerCase().includes(needle),
        )
      : listings;
    const sorted = [...matched];
    if (sortKey === "urgent") {
      sorted.sort((a, b) => Number(b.urgent) - Number(a.urgent));
    } else if (sortKey === "start") {
      sorted.sort(
        (a, b) =>
          new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
      );
    }
    return sorted;
  }, [listings, query, sortKey]);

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
    setLifecycleError(null);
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

  const selectedListing = useMemo(
    () => listings.find((l) => l.id === selectedId) ?? null,
    [listings, selectedId],
  );
  const drawerApplication = drawerId
    ? (candidates.find((c) => c.id === drawerId) ?? null)
    : null;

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

  const rangeStart = counts.total === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, counts.total);

  return (
    <div className={`${SITE_SHELL} flex flex-col gap-6 py-4 lg:py-6`}>
      <header className="flex flex-col gap-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1">
            <h1 className="text-display-sm sm:text-display">Mes annonces</h1>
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

        <div className="flex flex-col gap-3 border-t border-border pt-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {buckets.map((bucket) => {
              const active = currentFilter === bucket.id;
              return (
                <button
                  key={bucket.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onFilterChange(bucket.id)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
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
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                urgentOnly
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-surface-2 text-muted hover:text-foreground"
              }`}
            >
              Urgentes
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-full sm:w-52">
              <SearchIcon
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher par titre"
                aria-label="Rechercher par titre"
                className="field-input rounded-full py-1.5 pl-10"
              />
            </div>
            <SelectPill
              label="Tri :"
              ariaLabel="Trier les annonces"
              value={sortKey}
              onChange={(next) => setSortKey(next as SortKey)}
              options={SORT_OPTIONS}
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
            <div className="overflow-hidden rounded-card border border-border bg-surface-2">
              {visibleListings.length === 0 ? (
                <div className="flex flex-col items-center gap-4 p-8 text-center">
                  <p className="text-sm text-muted">Aucune annonce trouvée.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      if (urgentOnly) onUrgentToggle();
                      if (currentFilter !== "ALL") onFilterChange("ALL");
                    }}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Réinitialiser
                  </button>
                </div>
              ) : (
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
              )}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-1 text-muted">
                <span className="text-sm tabular-nums">
                  {rangeStart} – {rangeEnd} sur {counts.total}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Page précédente"
                    disabled={page <= 1 || loading}
                    onClick={() => onPageChange(page - 1)}
                    className="inline-flex size-8 items-center justify-center rounded-full border border-border transition-colors hover:text-foreground disabled:opacity-40"
                  >
                    <ArrowLeftIcon className="size-4" />
                  </button>
                  <span className="px-1 text-sm tabular-nums">
                    {page} / {totalPages}
                  </span>
                  <button
                    type="button"
                    aria-label="Page suivante"
                    disabled={page >= totalPages || loading}
                    onClick={() => onPageChange(page + 1)}
                    className="inline-flex size-8 items-center justify-center rounded-full border border-border transition-colors hover:text-foreground disabled:opacity-40"
                  >
                    <ArrowRightIcon className="size-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="min-w-0 lg:col-span-8">
            {selectedListing ? (
              <ListingInspector
                key={selectedListing.id}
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
                onShortlist={handleShortlist}
                onReject={handleReject}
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
            if (saved) setSelectedId(saved.id);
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
          onClose={() => setDrawerId(null)}
          onShortlist={() => handleShortlist(drawerApplication)}
          onAccept={() => handleAccept(drawerApplication)}
          onReject={() => handleReject(drawerApplication)}
        />
      )}
    </div>
  );
}
