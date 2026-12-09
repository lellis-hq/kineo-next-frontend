import Link from "next/link";
import { SearchIcon } from "@/components/atoms/icons";
import { SegmentedControl } from "@/components/molecules/segmented-control";
import {
  APPLICATION_FILTERS,
  APPLICATIONS_SORT_OPTIONS,
  type ApplicationsData,
  type ApplicationsFilter,
  type ApplicationsSortKey,
  countForBucket,
  countForSituation,
  hasSituation,
  REJECTION_SITUATIONS,
  type RejectionSituationFilter,
  summarySentence,
} from "@/lib/applications";

/** The applications page's title, status tabs, search, sort and rejection filter. */
export function ApplicationsToolbar({
  data,
  currentFilter,
  onFilterChange,
  currentSituation,
  onSituationChange,
  query,
  onQueryChange,
  sort,
  onSortChange,
}: {
  data: ApplicationsData;
  currentFilter: ApplicationsFilter;
  onFilterChange: (filter: ApplicationsFilter) => void;
  currentSituation: RejectionSituationFilter;
  onSituationChange: (situation: RejectionSituationFilter) => void;
  query: string;
  onQueryChange: (query: string) => void;
  sort: ApplicationsSortKey;
  onSortChange: (sort: ApplicationsSortKey) => void;
}) {
  return (
    <section
      aria-labelledby="applications-heading"
      className="flex flex-col gap-4 border-b border-border pb-6"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <h1
            id="applications-heading"
            className="text-balance text-display-sm sm:text-display"
          >
            Mes candidatures
          </h1>
          <p className="text-sm text-muted">{summarySentence(data)}</p>
        </div>
        <Link
          href="/listings"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-label-lg text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          <SearchIcon aria-hidden="true" className="size-4" />
          Explorer les annonces
        </Link>
      </div>

      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div
          role="tablist"
          aria-label="Filtrer les candidatures par statut"
          className="flex flex-wrap items-center gap-2"
        >
          {APPLICATION_FILTERS.map((option) => {
            const active = option.id === currentFilter;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onFilterChange(option.id)}
                className={
                  active
                    ? "rounded-full bg-primary px-4 py-2 text-label-lg text-primary-foreground transition-colors"
                    : "rounded-full border border-border bg-surface-2 px-4 py-2 text-label-lg text-muted transition-colors hover:text-foreground"
                }
              >
                {option.label} ({countForBucket(option, data)})
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <SearchIcon
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
            <label htmlFor="applications-search" className="sr-only">
              Rechercher un cabinet ou une ville
            </label>
            <input
              id="applications-search"
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Cabinet, ville, spécialité…"
              className="field-input rounded-full pl-10"
            />
          </div>

          <label htmlFor="applications-sort" className="sr-only">
            Trier les candidatures
          </label>
          <select
            id="applications-sort"
            value={sort}
            onChange={(event) =>
              onSortChange(event.target.value as ApplicationsSortKey)
            }
            className="field-input field-select w-full rounded-full sm:w-auto"
          >
            {APPLICATIONS_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {currentFilter === "REFUSED" && hasSituation(data) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-xs font-medium text-muted">
            Précisez le motif
          </span>
          <SegmentedControl
            className="w-fit"
            ariaLabel="Filtrer les candidatures refusées par situation"
            options={REJECTION_SITUATIONS.map((option) => ({
              ...option,
              count: countForSituation(option.id, data),
            }))}
            value={currentSituation}
            onChange={onSituationChange}
          />
        </div>
      )}
    </section>
  );
}
