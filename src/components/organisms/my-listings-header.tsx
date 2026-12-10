import { Button } from "@/components/atoms/button";
import { PlusIcon } from "@/components/atoms/icons";
import { SelectPill } from "@/components/atoms/select-pill";
import { FilterTab } from "@/components/molecules/filter-tab";
import {
  type ListingsFilter,
  PILOTAGE_SORT_OPTIONS,
  type PilotageSortKey,
} from "@/lib/listings";

export interface MyListingsFilters {
  current: ListingsFilter;
  urgentOnly: boolean;
  onChange: (filter: ListingsFilter) => void;
  onUrgentToggle: () => void;
}

/** The pilotage page's title, create button, status pills, urgency and sort. */
export function MyListingsHeader({
  subtitle,
  buckets,
  filters,
  sortKey,
  onSortChange,
  onCreate,
}: {
  subtitle: string;
  buckets: Array<{ id: ListingsFilter; label: string; count: number }>;
  filters: MyListingsFilters;
  sortKey: PilotageSortKey;
  onSortChange: (key: PilotageSortKey) => void;
  onCreate: () => void;
}) {
  return (
    <header className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-balance text-display-sm sm:text-display">
            Mes annonces
          </h1>
          <p className="text-sm text-muted">{subtitle}</p>
        </div>
        <Button
          onClick={onCreate}
          className="w-fit shrink-0 gap-2 self-start rounded-full px-5 py-2.5 text-label-lg sm:self-auto"
        >
          <PlusIcon aria-hidden="true" className="size-4" />
          Nouvelle annonce
        </Button>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {buckets.map((bucket) => (
            <FilterTab
              key={bucket.id}
              label={bucket.label}
              count={bucket.count}
              active={filters.current === bucket.id}
              onClick={() => filters.onChange(bucket.id)}
            />
          ))}
          <FilterTab
            label="Urgentes"
            urgent
            active={filters.urgentOnly}
            onClick={filters.onUrgentToggle}
          />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <SelectPill
            label="Tri :"
            ariaLabel="Trier les annonces"
            value={sortKey}
            onChange={onSortChange}
            options={PILOTAGE_SORT_OPTIONS}
          />
        </div>
      </div>
    </header>
  );
}
