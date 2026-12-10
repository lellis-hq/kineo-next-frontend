import { PlusIcon, ZapIcon } from "@/components/atoms/icons";
import { SelectPill } from "@/components/atoms/select-pill";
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
          onClick={onCreate}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          <PlusIcon aria-hidden="true" className="size-4" />
          Nouvelle annonce
        </button>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {buckets.map((bucket) => {
            const active = filters.current === bucket.id;
            return (
              <button
                key={bucket.id}
                type="button"
                aria-pressed={active}
                onClick={() => filters.onChange(bucket.id)}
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
            aria-pressed={filters.urgentOnly}
            onClick={filters.onUrgentToggle}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              filters.urgentOnly
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-surface-2 text-muted hover:text-foreground"
            }`}
          >
            <ZapIcon
              aria-hidden="true"
              className={`size-3.5 ${filters.urgentOnly ? "" : "text-warning"}`}
            />
            Urgentes
          </button>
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
