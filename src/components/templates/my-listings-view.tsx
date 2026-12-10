"use client";

import { useCallback, useState } from "react";
import { Skeleton } from "@/components/atoms/skeleton";
import { ConfirmDialog } from "@/components/molecules/confirm-dialog";
import { EmptyState } from "@/components/molecules/empty-state";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { CandidateDrawer } from "@/components/organisms/candidate-drawer";
import type { ListingAction } from "@/components/organisms/listing-actions";
import { ListingFormDrawer } from "@/components/organisms/listing-form-drawer";
import { ListingInspector } from "@/components/organisms/listing-inspector";
import {
  type MyListingsFilters,
  MyListingsHeader,
} from "@/components/organisms/my-listings-header";
import { MyListingsRail } from "@/components/organisms/my-listings-rail";
import { errorMessage } from "@/lib/api-errors";
import { plural } from "@/lib/format";
import { useCandidateDecisions } from "@/lib/hooks/use-candidate-decisions";
import { useListingAction } from "@/lib/hooks/use-listing-action";
import { useListingPhotos } from "@/lib/hooks/use-listing-photos";
import { usePilotageView } from "@/lib/hooks/use-pilotage-view";
import { SITE_SHELL } from "@/lib/layout";
import {
  ACTION_SUCCESS,
  deleteListing,
  type ListingStatusCounts,
  listingFilterBuckets,
  type MyListing,
  publishListing,
  recruitingCount,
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
  filters: MyListingsFilters;
  pagination: {
    page: number;
    total: number;
    totalPages: number;
    pageSize: MyListingsPageSize;
    onPageChange: (page: number) => void;
    onPrefetchPage?: (page: number) => void;
    onPageSizeChange: (size: MyListingsPageSize) => void;
  };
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
  filters,
  pagination,
  loading,
  onRefresh,
}: MyListingsViewProps) {
  const buckets = listingFilterBuckets(counts);

  const [asking, setAsking] = useState<ListingAction | null>(null);
  const [lifecycleError, setLifecycleError] = useState<string | null>(null);
  const resetSelectionPanels = useCallback(() => {
    setAsking(null);
    setLifecycleError(null);
  }, []);

  const {
    query,
    setQuery,
    sortKey,
    setSortKey,
    selectedId,
    selectListing,
    visibleListings,
    inspectorRef,
  } = usePilotageView(listings, resetSelectionPanels);

  const [formMode, setFormMode] = useState<FormMode>(null);
  const [practices, setPractices] = useState<MyPractice[]>([]);
  const [lifecyclePending, setLifecyclePending] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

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

  const selectedListing =
    listings.find((listing) => listing.id === selectedId) ?? null;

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
    <div className={`${SITE_SHELL} flex flex-col gap-8 py-4 lg:py-6`}>
      <MyListingsHeader
        subtitle={subtitle}
        buckets={buckets}
        filters={filters}
        sortKey={sortKey}
        onSortChange={setSortKey}
        onCreate={() => void openForm({ kind: "create" })}
      />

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
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 lg:sticky lg:top-8 lg:col-span-4">
            <MyListingsRail
              query={query}
              onQueryChange={setQuery}
              listings={visibleListings}
              selectedId={selectedId}
              onSelect={selectListing}
              loading={loading}
              page={pagination.page}
              total={pagination.total}
              totalPages={pagination.totalPages}
              pageSize={pagination.pageSize}
              onPageChange={pagination.onPageChange}
              onReset={() => {
                setQuery("");
                if (filters.urgentOnly) filters.onUrgentToggle();
                if (filters.current !== "ALL") filters.onChange("ALL");
              }}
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
                photos={photos}
                photosLoading={photosLoading}
                lifecycle={{
                  feedback:
                    listingAction.feedback?.listingId === selectedListing.id
                      ? listingAction.feedback.message
                      : undefined,
                  error:
                    listingAction.error?.listingId === selectedListing.id
                      ? listingAction.error.message
                      : undefined,
                  acting: listingAction.actingId === selectedListing.id,
                  asking,
                  onAsk: setAsking,
                  onEdit: () =>
                    void openForm({
                      kind: "edit",
                      listing: selectedListing,
                    }),
                  onPublish: () => void handlePublish(),
                  onDelete: () => setConfirmingDelete(true),
                  onCloseListing: () =>
                    listingAction.run(
                      selectedListing.id,
                      "close",
                      ACTION_SUCCESS.close,
                    ),
                  onCancelListing: () =>
                    listingAction.run(
                      selectedListing.id,
                      "cancel",
                      ACTION_SUCCESS.cancel,
                    ),
                  lifecyclePending,
                }}
                candidates={{
                  candidates,
                  loading: candidatesLoading,
                  error: candidatesError,
                  counts: candidateCounts,
                  busyId,
                  onRetry: () => refreshCandidates(),
                  onOpenDossier: openDossier,
                  onShortlist: shortlist,
                  onAccept: accept,
                  onReject: reject,
                  onReopen: reopen,
                  onCancelPlacement: cancelPlacement,
                }}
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

      <ConfirmDialog
        open={confirmingDelete}
        title="Supprimer ce brouillon ?"
        description="Cette annonce sera définitivement supprimée. Cette action est irréversible."
        confirmLabel="Supprimer le brouillon"
        pendingLabel="Suppression…"
        pending={lifecyclePending}
        tone="danger"
        onConfirm={() => {
          setConfirmingDelete(false);
          void handleDelete();
        }}
        onCancel={() => setConfirmingDelete(false)}
      />
    </div>
  );
}
