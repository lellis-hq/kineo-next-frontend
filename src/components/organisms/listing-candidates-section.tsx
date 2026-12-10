import { useState } from "react";
import { FileTextIcon } from "@/components/atoms/icons";
import { CandidateRow } from "@/components/molecules/candidate-row";
import { EmptyState } from "@/components/molecules/empty-state";
import { InlineAlert } from "@/components/molecules/inline-alert";
import {
  CANDIDATE_FILTERS,
  type CandidateFilter,
  candidateFilterCounts,
  filterCandidates,
  type MyListing,
  type ReceivedApplication,
  type ReceivedApplicationCounts,
} from "@/lib/listings";

export interface ListingCandidatesProps {
  candidates: ReceivedApplication[];
  loading: boolean;
  error: string | null;
  /** Server totals for the listing's applications; null until the first read. */
  counts: ReceivedApplicationCounts | null;
  busyId: string | null;
  onRetry: () => void;
  /** Opens the dossier drawer; null hides the open-dossier buttons. */
  onOpenDossier: (application: ReceivedApplication) => void;
  onShortlist: (application: ReceivedApplication) => void;
  onAccept: (application: ReceivedApplication) => void;
  onReject: (application: ReceivedApplication, reason?: string) => void;
  onReopen: (application: ReceivedApplication) => void;
  onCancelPlacement: (application: ReceivedApplication) => void;
}

/** The received candidates, their filters and the loading and empty states. */
export function ListingCandidatesSection({
  listing,
  candidates,
  loading,
  error,
  counts,
  busyId,
  onRetry,
  onOpenDossier,
  onShortlist,
  onAccept,
  onReject,
  onReopen,
  onCancelPlacement,
}: { listing: MyListing } & ListingCandidatesProps) {
  const [candidateFilter, setCandidateFilter] =
    useState<CandidateFilter>("all");

  const filterCounts = candidateFilterCounts(candidates, counts ?? undefined);
  const shownCandidates = filterCandidates(candidates, candidateFilter);

  return (
    <section
      aria-label="Candidatures reçues"
      className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-title-lg">Candidatures reçues</h3>

        {!loading && !error && candidates.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {CANDIDATE_FILTERS.map((filter) => {
              const active = candidateFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCandidateFilter(filter.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-label-sm transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-surface-2 text-muted hover:text-foreground"
                  }`}
                >
                  <span>{filter.label}</span>
                  <span
                    className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-semibold tabular-nums ${
                      active
                        ? "bg-primary-foreground/15 text-primary-foreground"
                        : "bg-surface-3 text-foreground"
                    }`}
                  >
                    {filterCounts[filter.id]}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {loading ? (
        <p className="flex items-center gap-2 py-6 text-sm text-muted">
          <FileTextIcon aria-hidden="true" className="size-4" />
          Chargement des candidatures…
        </p>
      ) : error ? (
        <div className="flex flex-col items-start gap-3">
          <InlineAlert as="p" tone="danger">
            {error}
          </InlineAlert>
          <button
            type="button"
            onClick={onRetry}
            className="text-sm font-medium text-primary hover:underline"
          >
            Réessayer
          </button>
        </div>
      ) : candidates.length === 0 ? (
        <EmptyState
          title="Aucune candidature"
          description={
            listing.status === "DRAFT"
              ? "Publiez l'annonce pour que les candidats puissent postuler."
              : "Votre annonce est en ligne : les candidats postulent depuis le fil public."
          }
        />
      ) : shownCandidates.length === 0 ? (
        <div className="flex flex-col items-start gap-2 py-4">
          <p className="text-sm text-muted">Aucun candidat dans ce filtre.</p>
          <button
            type="button"
            onClick={() => setCandidateFilter("all")}
            className="text-sm font-medium text-primary hover:underline"
          >
            Voir tous les candidats
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {shownCandidates.map((candidate) => (
            <CandidateRow
              key={candidate.id}
              application={candidate}
              busy={busyId === candidate.id}
              onOpenDossier={() => onOpenDossier(candidate)}
              onShortlist={() => onShortlist(candidate)}
              onAccept={() => onAccept(candidate)}
              onReject={(reason) => onReject(candidate, reason)}
              onReopen={() => onReopen(candidate)}
              onCancelPlacement={() => onCancelPlacement(candidate)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
