"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SearchIcon } from "@/components/atoms/icons";
import { EmptyState } from "@/components/molecules/empty-state";
import { Pagination } from "@/components/molecules/pagination";
import { SegmentedControl } from "@/components/molecules/segmented-control";
import {
  ApplicationListCard,
  ApplicationListHeader,
  ApplicationListRow,
  PositiveApplicationCard,
} from "@/components/organisms/applications-sections";
import {
  APPLICATION_FILTERS,
  type ApplicationsData,
  type ApplicationsFilter,
  countForBucket,
  countForSituation,
  REJECTION_SITUATIONS,
  type RejectionSituationFilter,
} from "@/lib/applications";
import { SITE_SHELL } from "@/lib/layout";
import {
  APPLICATIONS_PAGE_SIZE_CHOICES,
  type ApplicationsPageSize,
} from "@/lib/page-size";
import { SPECIALTY_LABELS } from "@/lib/profile";

/** Which section a loaded application belongs to, as the page groups them. */
type Section = "positive" | "pending" | "closed";

const SECTION_OF: Record<string, Section> = {
  SHORTLISTED: "positive",
  ACCEPTED: "positive",
  PENDING: "pending",
  REJECTED: "closed",
  WITHDRAWN: "closed",
};

type SortKey = "recent" | "start";

/** Two rows of two cards before the section asks to be unfolded. */
const POSITIVE_PREVIEW_COUNT = 4;

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "recent", label: "Tri : Plus récentes" },
  { value: "start", label: "Tri : Début de mission" },
];

interface ApplicationsViewProps {
  data: ApplicationsData;
  onPageChange: (page: number) => void;
  onPrefetchPage?: (page: number) => void;
  onFilterChange: (filter: ApplicationsFilter) => void;
  currentFilter: ApplicationsFilter;
  currentSituation: RejectionSituationFilter;
  onSituationChange: (situation: RejectionSituationFilter) => void;
  pageSize: ApplicationsPageSize;
  onPageSizeChange: (size: ApplicationsPageSize) => void;
  loading: boolean;
}

/**
 * /applications as the mockup reads it: a display header with the two facts
 * that matter, one toolbar line — filter pills, search, sort — then the
 * dossiers grouped by what they ask of the member: the positive answers as
 * highlight cards, the waiting ones in an aligned list, the closed ones
 * folded away. Search and sort work over the loaded page; the server owns
 * the filter and the pagination.
 */
export function ApplicationsView({
  data,
  onPageChange,
  onPrefetchPage,
  onFilterChange,
  currentFilter,
  currentSituation,
  onSituationChange,
  pageSize,
  onPageSizeChange,
  loading,
}: ApplicationsViewProps) {
  const hasAny = data.counts.total > 0;
  const positiveCount = data.counts.ACCEPTED + data.counts.SHORTLISTED;

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("recent");
  const [archivesOpen, setArchivesOpen] = useState(false);
  const [allPositiveShown, setAllPositiveShown] = useState(false);

  const rows = useMemo(
    () => sortRows(data.applications, sort),
    [data.applications, sort],
  );

  const searching = query.trim().length > 0;
  const matches = useMemo(
    () => (searching ? matchRows(rows, query) : rows),
    [rows, searching, query],
  );

  const positive = rows.filter((row) => SECTION_OF[row.status] === "positive");
  const pending = rows.filter((row) => SECTION_OF[row.status] === "pending");
  const closed = rows.filter((row) => SECTION_OF[row.status] === "closed");
  const closedTotal = data.counts.REJECTED + data.counts.WITHDRAWN;

  return (
    <div className={`${SITE_SHELL} flex flex-col gap-8 py-4 lg:py-6`}>
      {hasAny && (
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
                        ? "rounded-full bg-primary px-4 py-1.5 text-label-lg text-primary-foreground transition-colors"
                        : "rounded-full border border-border bg-surface-2 px-4 py-1.5 text-label-lg text-muted transition-colors hover:text-foreground"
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
                  onChange={(event) => setQuery(event.target.value)}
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
                onChange={(event) => setSort(event.target.value as SortKey)}
                className="field-input w-full rounded-full sm:w-auto"
              >
                {SORT_OPTIONS.map((option) => (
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
      )}

      {!hasAny ? (
        <EmptyState
          fill
          title="Aucune candidature pour l'instant"
          description="Parcourez les annonces ouvertes et candidatez en un clic avec un message personnalisé."
          actionLabel="Parcourir les annonces"
          actionHref="/listings"
        />
      ) : searching ? (
        <section
          aria-label="Résultats de la recherche"
          className="flex flex-col gap-3"
        >
          {matches.length > 0 ? (
            <>
              <p className="text-sm text-muted">
                <span className="text-foreground tabular-nums">
                  {matches.length}
                </span>{" "}
                résultat{matches.length > 1 ? "s" : ""} sur cette page.
              </p>
              <ApplicationListCard>
                <ApplicationListHeader />
                {matches.map((application) => (
                  <ApplicationListRow
                    key={application.id}
                    application={application}
                    closed={SECTION_OF[application.status] === "closed"}
                  />
                ))}
              </ApplicationListCard>
            </>
          ) : (
            <EmptyState
              fill
              title="Aucune candidature ne correspond"
              description="Ajustez votre recherche ou videz-la pour revoir toutes vos candidatures."
              actionLabel="Vider la recherche"
              onAction={() => setQuery("")}
            />
          )}
        </section>
      ) : currentFilter === "ALL" ? (
        <>
          {positive.length > 0 && (
            <section
              aria-labelledby="positive-heading"
              className="flex flex-col gap-3"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 id="positive-heading" className="text-headline-md">
                  À confirmer
                </h2>
                <span className="text-sm text-primary">
                  {positiveCount} réponse{positiveCount > 1 ? "s" : ""} positive
                  {positiveCount > 1 ? "s" : ""}
                </span>
              </div>
              <div className="grid items-stretch gap-4 md:grid-cols-2">
                {(allPositiveShown
                  ? positive
                  : positive.slice(0, POSITIVE_PREVIEW_COUNT)
                ).map((application) => (
                  <PositiveApplicationCard
                    key={application.id}
                    application={application}
                  />
                ))}
              </div>
              {positive.length > POSITIVE_PREVIEW_COUNT && (
                <button
                  type="button"
                  aria-expanded={allPositiveShown}
                  onClick={() => setAllPositiveShown((open) => !open)}
                  className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-surface-2 px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
                >
                  {allPositiveShown
                    ? "Réduire"
                    : `Voir les ${positive.length} réponses positives`}
                </button>
              )}
            </section>
          )}

          {pending.length > 0 && (
            <section
              aria-labelledby="pending-heading"
              className="flex flex-col gap-3"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 id="pending-heading" className="text-headline-md">
                  En attente de réponse
                </h2>
                <span className="font-data text-xs text-muted tabular-nums">
                  {data.counts.PENDING} dossier
                  {data.counts.PENDING > 1 ? "s" : ""} actif
                  {data.counts.PENDING > 1 ? "s" : ""}
                </span>
              </div>
              <ApplicationListCard>
                <ApplicationListHeader />
                {pending.map((application) => (
                  <ApplicationListRow
                    key={application.id}
                    application={application}
                  />
                ))}
              </ApplicationListCard>
            </section>
          )}

          {closed.length > 0 && (
            <section
              aria-labelledby="closed-heading"
              className="flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 id="closed-heading" className="text-headline-md text-muted">
                  Clôturées ({closedTotal})
                </h2>
                <button
                  type="button"
                  aria-expanded={archivesOpen}
                  onClick={() => setArchivesOpen((open) => !open)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-2 px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
                >
                  {archivesOpen
                    ? "Masquer les archives"
                    : "Afficher les archives"}
                </button>
              </div>
              {archivesOpen && (
                <ApplicationListCard>
                  <ApplicationListHeader closed />
                  {closed.map((application) => (
                    <ApplicationListRow
                      key={application.id}
                      application={application}
                      closed
                    />
                  ))}
                </ApplicationListCard>
              )}
            </section>
          )}
        </>
      ) : currentFilter === "SHORTLISTED" || currentFilter === "ACCEPTED" ? (
        <section className="flex flex-col gap-3">
          {positive.length > 0 ? (
            <div className="grid items-stretch gap-4 md:grid-cols-2">
              {positive.map((application) => (
                <PositiveApplicationCard
                  key={application.id}
                  application={application}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              fill
              title="Aucune candidature dans ce statut"
              description="Changez de filtre pour voir vos autres candidatures."
            />
          )}
        </section>
      ) : (
        <section className="flex flex-col gap-3">
          {rows.length > 0 ? (
            <ApplicationListCard>
              <ApplicationListHeader closed={currentFilter !== "PENDING"} />
              {rows.map((application) => (
                <ApplicationListRow
                  key={application.id}
                  application={application}
                  closed={SECTION_OF[application.status] === "closed"}
                />
              ))}
            </ApplicationListCard>
          ) : (
            <EmptyState
              fill
              title="Aucune candidature dans ce statut"
              description="Changez de filtre pour voir vos autres candidatures."
            />
          )}
        </section>
      )}

      {!searching && hasAny && (
        <Pagination
          currentPage={data.pagination.page}
          totalPages={data.pagination.totalPages}
          onPageChange={onPageChange}
          onPrefetch={onPrefetchPage}
          pageSize={pageSize}
          onPageSizeChange={onPageSizeChange}
          choices={APPLICATIONS_PAGE_SIZE_CHOICES}
          loading={loading}
        />
      )}
    </div>
  );
}

/** The two facts of the header, as one sentence. */
function summarySentence(data: ApplicationsData): string {
  const positives = data.counts.ACCEPTED;
  const awaiting = data.counts.PENDING + data.counts.SHORTLISTED;
  if (positives === 0 && awaiting === 0) {
    return "Aucune candidature n'attend de retour.";
  }
  const parts: string[] = [];
  if (positives > 0) {
    parts.push(
      `${positives} réponse${positives > 1 ? "s" : ""} positive${
        positives > 1 ? "s" : ""
      } à traiter`,
    );
  }
  if (awaiting > 0) {
    parts.push(
      `${awaiting} dossier${awaiting > 1 ? "s" : ""} en attente de retour`,
    );
  }
  return `${parts.join(" · ")}.`;
}

/** Newest first, or by the mission's start date with the open-ended last. */
function sortRows(
  applications: ApplicationsData["applications"],
  sort: SortKey,
): ApplicationsData["applications"] {
  const rows = [...applications];
  if (sort === "start") {
    rows.sort((a, b) => {
      const aStart = a.listing.startDate ?? "9999";
      const bStart = b.listing.startDate ?? "9999";
      return aStart.localeCompare(bStart);
    });
  }
  return rows;
}

/** Case-insensitive match over the posting's own words. */
function matchRows(
  applications: ApplicationsData["applications"],
  query: string,
): ApplicationsData["applications"] {
  const needle = query.trim().toLowerCase();
  return applications.filter((application) => {
    const { listing } = application;
    const haystack = [
      listing.title,
      listing.practiceName,
      listing.practiceCity,
      listing.specialty ? SPECIALTY_LABELS[listing.specialty] : "",
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
}

/**
 * Whether any situation has rows. « Toutes » is excluded: an erasure settles a
 * rejection without putting it in any of the three.
 */
function hasSituation(data: ApplicationsData): boolean {
  return REJECTION_SITUATIONS.some(
    (option) => option.id !== "ALL" && countForSituation(option.id, data) > 0,
  );
}
