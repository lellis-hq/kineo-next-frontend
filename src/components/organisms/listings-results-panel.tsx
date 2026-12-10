import type { Ref } from "react";
import { ActiveFilterChips } from "@/components/molecules/active-filter-chips";
import { EmptyState } from "@/components/molecules/empty-state";
import { InlineRetryBanner } from "@/components/molecules/inline-retry-banner";
import { Pagination } from "@/components/molecules/pagination";
import { Panel } from "@/components/molecules/panel";
import { SegmentedControl } from "@/components/molecules/segmented-control";
import { ListingCard } from "@/components/organisms/listing-card";
import { ListingsTable } from "@/components/organisms/listings-table";
import { cn } from "@/lib/cn";
import type {
  BrowseFormFilters,
  BrowseHorizon,
  BrowseListing,
  ListingSpotlight,
  ListingsTableHandle,
} from "@/lib/listings";
import type { PageSize } from "@/lib/page-size";

interface BrowseHorizonOption {
  id: BrowseHorizon;
  label: string;
}

const BROWSE_HORIZONS: readonly BrowseHorizonOption[] = [
  { id: "ALL", label: "Toutes" },
  { id: "WEEK", label: "Cette semaine" },
  { id: "MONTH", label: "Ce mois" },
  { id: "LATER", label: "Plus tard" },
];

/**
 * From `lg` the page is a full-height shell, so the box absorbs what the map
 * leaves and the spare room falls inside the table frame, keeping the pager at
 * the card's foot. Below `lg` it hugs its rows.
 */
const RESULTS_BOX = "lg:min-h-0 lg:flex-1";

/**
 * Declared on both states: a transition class added together with the opacity
 * it animates has nothing to transition from.
 */
const REFRESHING = "transition-opacity duration-(--duration-state) ease-out";

/** Turning the collection: which page, how big, what the pager announces. */
interface ListingsPaging {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPrefetchPage?: (page: number) => void;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
  /** Nonce of a pick that changed page — drives the pager's flash. */
  pageHighlight?: number | null;
}

/** The pick, shared with the map: hover previews, click holds. */
interface ListingsSelection {
  onHoveredChange?: (id: string | null) => void;
  selectedListingId?: string | null;
  onListingSelect?: (listing: BrowseListing) => void;
  spotlight?: ListingSpotlight | null;
  /** What a screen reader hears after a pick, page turn included. */
  announcement?: string;
  tableRef?: Ref<ListingsTableHandle>;
}

/** The narrowing, shared with the chips row and the toolbar. */
interface ListingsFiltering {
  filters: BrowseFormFilters;
  onFiltersChange: (patch: Partial<BrowseFormFilters>) => void;
  onResetFilters: () => void;
  filtered: boolean;
  horizon: BrowseHorizon;
  onHorizonChange: (horizon: BrowseHorizon) => void;
}

interface ListingsResultsPanelProps {
  listings: BrowseListing[];
  total: number;
  loading: boolean;
  /** A failed refresh; the rows on screen may be stale. */
  error?: unknown;
  onRetry?: () => void;
  paging: ListingsPaging;
  selection: ListingsSelection;
  filtering: ListingsFiltering;
}

/**
 * The results: the period row, the rows (cards or table, one removed by CSS),
 * and the pager.
 */
export function ListingsResultsPanel({
  listings,
  total,
  loading,
  error,
  onRetry,
  paging,
  selection,
  filtering,
}: ListingsResultsPanelProps) {
  const {
    page,
    totalPages,
    onPageChange,
    onPrefetchPage,
    pageSize,
    onPageSizeChange,
    pageHighlight,
  } = paging;
  const {
    onHoveredChange,
    selectedListingId,
    onListingSelect,
    spotlight,
    announcement,
    tableRef,
  } = selection;
  const {
    filters,
    onFiltersChange,
    onResetFilters,
    filtered,
    horizon,
    onHorizonChange,
  } = filtering;
  return (
    <Panel
      fill
      className="relative lg:flex-[5]"
      title={
        <>
          Annonces <span className="text-muted tabular-nums">{total}</span>
        </>
      }
      action={
        <div className="flex min-w-0 flex-wrap items-center justify-end gap-3">
          {/*
            Reserved with `invisible` rather than removed, so the wrapping header
            keeps its height; `invisible` also takes it out of the a11y tree.
          */}
          <span
            className={cn(
              "text-xs whitespace-nowrap text-muted",
              !loading && "invisible",
            )}
            aria-live="polite"
          >
            Actualisation…
          </span>

          {/* `min-w-0` lets the track shrink on a phone. */}
          <SegmentedControl
            ariaLabel="Filtrer les annonces par date de début"
            options={BROWSE_HORIZONS}
            value={horizon}
            onChange={onHorizonChange}
          />
        </div>
      }
    >
      {loading && <div className="browse-progress" aria-hidden="true" />}
      {error && onRetry ? (
        <InlineRetryBanner
          noun="Les annonces"
          onRetry={onRetry}
          error={error}
          className="mx-0 mb-3 max-w-none px-0 pt-0"
        />
      ) : null}
      <ActiveFilterChips
        filters={filters}
        onFiltersChange={onFiltersChange}
        onResetFilters={onResetFilters}
      />

      {/*
        A size container: cards or table is decided by this panel's width, not
        the screen's. `data-results` scopes the table's `scrollToId`.
      */}
      <div
        data-results
        aria-busy={loading}
        className={cn("@container flex flex-col", RESULTS_BOX)}
      >
        {/* Kept mounted, so a pick landing on an empty page is announced. */}
        <output className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </output>

        {listings.length === 0 ? (
          <EmptyState
            fill
            title={
              filtered
                ? "Aucune annonce ne correspond à ces filtres"
                : "Aucune annonce ouverte pour le moment"
            }
            description={
              filtered
                ? "Élargissez votre recherche en retirant un filtre ou une période."
                : "Revenez d'ici peu : les cabinets publient leurs remplacements au fil de l'eau."
            }
            actionLabel={filtered ? "Réinitialiser les filtres" : undefined}
            onAction={filtered ? onResetFilters : undefined}
          />
        ) : (
          <>
            {/*
              Siblings, not wrapped: the table frame must be a direct flex child
              of the results box to scroll inside it.
            */}
            <ul
              className={cn(
                REFRESHING,
                "flex flex-col gap-3 @md:hidden",
                loading && "opacity-60",
              )}
            >
              {listings.map((listing, index) => (
                <li key={listing.id}>
                  <ListingCard
                    listing={listing}
                    index={index}
                    selectedListingId={selectedListingId}
                    onListingSelect={onListingSelect}
                    spotlight={spotlight}
                  />
                </li>
              ))}
            </ul>

            <ListingsTable
              ref={tableRef}
              listings={listings}
              className={cn(REFRESHING, loading && "opacity-60", "lg:flex-1")}
              onHoveredChange={onHoveredChange}
              selectedListingId={selectedListingId}
              onListingSelect={onListingSelect}
              spotlight={spotlight}
            />
          </>
        )}
      </div>

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
        onPrefetch={onPrefetchPage}
        pageSize={pageSize as PageSize | undefined}
        onPageSizeChange={onPageSizeChange}
        loading={loading}
        highlight={pageHighlight}
        className="mt-3 lg:mt-4"
      />
    </Panel>
  );
}
