"use client";

import { useMemo, useState } from "react";
import { EmptyState } from "@/components/molecules/empty-state";
import { Pagination } from "@/components/molecules/pagination";
import { ApplicationList } from "@/components/organisms/application-list";
import { ApplicationListRow } from "@/components/organisms/application-list-row";
import { ApplicationsGroups } from "@/components/organisms/applications-groups";
import { ApplicationsToolbar } from "@/components/organisms/applications-toolbar";
import { PositiveApplicationCard } from "@/components/organisms/positive-application-card";
import {
  type ApplicationsData,
  type ApplicationsFilter,
  type ApplicationsSortKey,
  matchRows,
  type RejectionSituationFilter,
  SECTION_OF,
  sortRows,
} from "@/lib/applications";
import { SITE_SHELL } from "@/lib/layout";
import {
  APPLICATIONS_PAGE_SIZE_CHOICES,
  type ApplicationsPageSize,
} from "@/lib/page-size";

interface ApplicationsViewProps {
  data: ApplicationsData;
  filters: {
    current: ApplicationsFilter;
    situation: RejectionSituationFilter;
    onStatusChange: (filter: ApplicationsFilter) => void;
    onSituationChange: (situation: RejectionSituationFilter) => void;
  };
  pagination: {
    pageSize: ApplicationsPageSize;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: ApplicationsPageSize) => void;
    onPrefetchPage?: (page: number) => void;
  };
  loading: boolean;
}

/**
 * /applications as the mockup reads it: the toolbar owns the filter, search and
 * sort controls, the groups own the dossiers by what they ask of the member,
 * and this template only picks which cut to show. Search and sort work over
 * the loaded page; the server owns the filter and the pagination.
 */
export function ApplicationsView({
  data,
  filters,
  pagination,
  loading,
}: ApplicationsViewProps) {
  const hasAny = data.counts.total > 0;
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<ApplicationsSortKey>("recent");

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

  return (
    <div className={`${SITE_SHELL} flex flex-col gap-8 py-4 lg:py-6`}>
      {hasAny && (
        <ApplicationsToolbar
          data={data}
          currentFilter={filters.current}
          onFilterChange={filters.onStatusChange}
          currentSituation={filters.situation}
          onSituationChange={filters.onSituationChange}
          query={query}
          onQueryChange={setQuery}
          sort={sort}
          onSortChange={setSort}
        />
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
              <ApplicationList>
                {matches.map((application) => (
                  <ApplicationListRow
                    key={application.id}
                    application={application}
                    closed={SECTION_OF[application.status] === "closed"}
                  />
                ))}
              </ApplicationList>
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
      ) : filters.current === "ALL" ? (
        <ApplicationsGroups rows={rows} counts={data.counts} />
      ) : filters.current === "SHORTLISTED" ||
        filters.current === "ACCEPTED" ? (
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
            <ApplicationList>
              {rows.map((application) => (
                <ApplicationListRow
                  key={application.id}
                  application={application}
                  closed={SECTION_OF[application.status] === "closed"}
                />
              ))}
            </ApplicationList>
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
          onPageChange={pagination.onPageChange}
          onPrefetch={pagination.onPrefetchPage}
          pageSize={pagination.pageSize}
          onPageSizeChange={pagination.onPageSizeChange}
          choices={APPLICATIONS_PAGE_SIZE_CHOICES}
          loading={loading}
        />
      )}
    </div>
  );
}
