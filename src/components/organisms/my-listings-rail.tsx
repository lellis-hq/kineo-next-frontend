import { SearchIcon, SearchXIcon } from "@/components/atoms/icons";
import { Skeleton } from "@/components/atoms/skeleton";
import { CompactPager } from "@/components/molecules/compact-pager";
import { OfferListRow } from "@/components/molecules/offer-list-row";
import type { MyListing } from "@/lib/listings";
import type { MyListingsPageSize } from "@/lib/page-size";

/** The pilotage's left rail: search, the selectable offers and the pager. */
export function MyListingsRail({
  query,
  onQueryChange,
  listings,
  selectedId,
  onSelect,
  loading,
  page,
  total,
  totalPages,
  pageSize,
  onPageChange,
  onReset,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  listings: MyListing[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  loading: boolean;
  page: number;
  total: number;
  totalPages: number;
  pageSize: MyListingsPageSize;
  onPageChange: (page: number) => void;
  onReset: () => void;
}) {
  return (
    <>
      <div className="relative w-full">
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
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
        ) : listings.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-8 text-center">
            <SearchXIcon aria-hidden="true" className="size-8 text-muted" />
            <p className="text-sm text-muted">Aucune annonce trouvée.</p>
            <button
              type="button"
              onClick={onReset}
              className="rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              Réinitialiser
            </button>
          </div>
        ) : (
          listings.map((listing) => (
            <OfferListRow
              key={listing.id}
              listing={listing}
              selected={listing.id === selectedId}
              onSelect={() => onSelect(listing.id)}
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
    </>
  );
}
