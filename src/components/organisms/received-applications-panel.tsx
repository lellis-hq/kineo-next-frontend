import { useState } from "react";
import { EmptyState } from "@/components/molecules/empty-state";
import { Pagination } from "@/components/molecules/pagination";
import { Panel } from "@/components/molecules/panel";
import type { ReceivedApplicationCallbacks } from "@/components/molecules/received-application-actions";
import { ReceivedApplicationCard } from "@/components/molecules/received-application-card";
import { SegmentedControl } from "@/components/molecules/segmented-control";
import { ReceivedApplicationsTable } from "@/components/organisms/received-applications-table";
import { isAwaitingDecision } from "@/lib/applications";
import {
  countForReceivedFilter,
  type ListingApplicationsData,
  type MyListing,
  RECEIVED_FILTERS,
  type ReceivedApplication,
  type ReceivedApplicationsFilter,
} from "@/lib/listings";

interface ReceivedApplicationsPanelProps {
  listing: MyListing;
  received: ListingApplicationsData;
  filter: ReceivedApplicationsFilter;
  onFilterChange: (filter: ReceivedApplicationsFilter) => void;
  onPageChange: (page: number) => void;
  onPrefetchPage?: (page: number) => void;
  loading: boolean;
  /** The decision callbacks, bound per application by the caller. */
  actions: (application: ReceivedApplication) => ReceivedApplicationCallbacks;
}

/** Who to show first: the first candidate still waiting on a decision. */
function firstToDecide(
  applications: readonly ReceivedApplication[],
): ReceivedApplication | undefined {
  return (
    applications.find((entry) => isAwaitingDecision(entry.status)) ??
    applications[0]
  );
}

/**
 * A listing's candidates, as the console board's main column: the filter row
 * and the list (table beside, cards on a phone), the pager, and the picked
 * candidate in the panel below. Selection is this organism's own state — a
 * filter or a page change that takes the pick off screen falls back to the
 * first candidate still waiting on a decision.
 */
export function ReceivedApplicationsPanel({
  listing,
  received,
  filter,
  onFilterChange,
  onPageChange,
  onPrefetchPage,
  loading,
  actions,
}: ReceivedApplicationsPanelProps) {
  const [selectedId, setSelectedId] = useState<string>();
  const selected =
    received.applications.find((entry) => entry.id === selectedId) ??
    firstToDecide(received.applications);

  return (
    <>
      <Panel
        title={
          <>
            Candidatures reçues{" "}
            <span className="text-muted tabular-nums">
              {received.counts.total}
            </span>
          </>
        }
        action={
          // Rendered in every state: counters reading (0) explain an empty bucket.
          <SegmentedControl
            className="w-fit"
            ariaLabel="Filtrer les candidats par statut"
            options={RECEIVED_FILTERS.map((option) => ({
              ...option,
              count: countForReceivedFilter(option, received.counts),
            }))}
            value={filter}
            onChange={onFilterChange}
          />
        }
      >
        {loading ? (
          <p className="py-10 text-center text-sm text-muted">
            Chargement des candidatures…
          </p>
        ) : received.total === 0 ? (
          <EmptyState
            fill
            title={
              listing.status === "DRAFT"
                ? "Annonce en brouillon"
                : "Aucune candidature"
            }
            description={
              listing.status === "DRAFT"
                ? "Elle n'a pas été diffusée : aucune candidature ne peut encore arriver."
                : filter === "ALL"
                  ? "Aucune candidature n'a été reçue pour cette annonce."
                  : "Aucun candidat dans cette catégorie."
            }
            actionLabel={
              filter === "ALL" ? undefined : "Voir tous les candidats"
            }
            onAction={
              filter === "ALL" ? undefined : () => onFilterChange("ALL")
            }
          />
        ) : (
          <>
            <div className="hidden sm:block">
              <ReceivedApplicationsTable
                applications={received.applications}
                selectedId={selected?.id}
                onSelect={setSelectedId}
              />
            </div>

            {/* Phones: every candidate as a card, decisions included. */}
            <ul className="flex flex-col gap-3 sm:hidden">
              {received.applications.map((application) => (
                <li key={application.id}>
                  <ReceivedApplicationCard
                    application={application}
                    actions={actions(application)}
                    className="px-5 py-5"
                  />
                </li>
              ))}
            </ul>
          </>
        )}

        <Pagination
          currentPage={received.page}
          totalPages={received.totalPages}
          onPageChange={onPageChange}
          onPrefetch={onPrefetchPage}
          className="mt-3 lg:mt-4"
        />
      </Panel>

      {selected && !loading && (
        <Panel title="Candidature" className="hidden sm:block">
          <ReceivedApplicationCard
            // Remount per candidate: the decision form keeps local state.
            key={selected.id}
            application={selected}
            actions={actions(selected)}
            className="rounded-none border-0 bg-transparent p-0 sm:p-0"
          />
        </Panel>
      )}
    </>
  );
}
