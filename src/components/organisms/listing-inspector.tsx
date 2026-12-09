import { useMemo, useState } from "react";
import {
  CalendarIcon,
  FileTextIcon,
  StethoscopeIcon,
  UsersIcon,
} from "@/components/atoms/icons";
import { CandidateRow } from "@/components/molecules/candidate-row";
import { EmptyState } from "@/components/molecules/empty-state";
import { InlineAlert } from "@/components/molecules/inline-alert";
import {
  type ListingAction,
  ListingActionConfirm,
} from "@/components/organisms/listing-actions";
import { ListingActionsMenu } from "@/components/organisms/listing-actions-menu";
import { PhotoUpload } from "@/components/organisms/photo-upload";
import { formatRelativeTime } from "@/lib/format";
import {
  CANCELABLE_LISTING_STATUSES,
  CANDIDATE_FILTERS,
  type CandidateFilter,
  CLOSABLE_LISTING_STATUSES,
  candidateFilterCounts,
  filterCandidates,
  LISTING_STATUS_META,
  type MyListing,
  RECRUITING_STATUSES,
  type ReceivedApplication,
  type ReceivedApplicationCounts,
  specialtyLabel,
} from "@/lib/listings";
import type { ApiStoredFile } from "@/lib/types/api";

/**
 * The pilotage split's right half: the selected listing's facts, then its
 * candidates, each with their message and the one-click decisions, then its
 * photos and its whole lifecycle - draft banner, edit, and the actions menu.
 * The rows and the menu live in their own molecules; this is the composite.
 */
export function ListingInspector({
  listing,
  candidates,
  candidatesLoading,
  candidatesError,
  candidateCounts,
  onRetryCandidates,
  photos,
  photosLoading,
  busyId,
  acting,
  asking,
  onAsk,
  onCloseListing,
  onCancelListing,
  listingFeedback,
  listingActionError,
  onEdit,
  onPublish,
  onDelete,
  lifecyclePending,
  onOpenDossier,
  onShortlist,
  onAccept,
  onReject,
  onReopen,
  onCancelPlacement,
}: {
  listing: MyListing;
  candidates: ReceivedApplication[];
  candidatesLoading: boolean;
  candidatesError: string | null;
  /** Server totals for the listing's applications; null until the first read. */
  candidateCounts: ReceivedApplicationCounts | null;
  onRetryCandidates: () => void;
  photos: ApiStoredFile[];
  photosLoading: boolean;
  busyId: string | null;
  acting: boolean;
  /** The take-down action awaiting its confirmation. */
  asking: ListingAction | null;
  onAsk: (action: ListingAction | null) => void;
  onCloseListing: () => void;
  onCancelListing: () => void;
  listingFeedback?: string;
  listingActionError?: string;
  onEdit: () => void;
  onPublish: () => void;
  onDelete: () => void;
  lifecyclePending: boolean;
  /** Opens the dossier drawer; null hides the open-dossier buttons. */
  onOpenDossier: (application: ReceivedApplication) => void;
  onShortlist: (application: ReceivedApplication) => void;
  onAccept: (application: ReceivedApplication) => void;
  onReject: (application: ReceivedApplication, reason?: string) => void;
  onReopen: (application: ReceivedApplication) => void;
  onCancelPlacement: (application: ReceivedApplication) => void;
}) {
  const status = LISTING_STATUS_META[listing.status];
  const recruiting = RECRUITING_STATUSES.has(listing.status);
  const canClose = CLOSABLE_LISTING_STATUSES.has(listing.status);
  const canCancel = CANCELABLE_LISTING_STATUSES.has(listing.status);
  const isDraft = listing.status === "DRAFT";
  const [candidateFilter, setCandidateFilter] =
    useState<CandidateFilter>("all");

  const filterCounts = useMemo(
    () => candidateFilterCounts(candidates, candidateCounts ?? undefined),
    [candidates, candidateCounts],
  );
  const shownCandidates = useMemo(
    () => filterCandidates(candidates, candidateFilter),
    [candidates, candidateFilter],
  );

  return (
    <div className="row-enter scrollbar-quiet flex flex-col gap-8 rounded-xl border border-border bg-surface p-6 sm:p-8 lg:max-h-[calc(100dvh-7rem-env(safe-area-inset-top))] lg:overflow-y-auto">
      {isDraft && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/40 bg-primary-container px-4 py-3">
          <span className="text-sm font-medium text-on-primary-container">
            Brouillon — non visible publiquement
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={lifecyclePending}
              onClick={onDelete}
              className="rounded-full border border-border bg-background px-3.5 py-2 text-xs font-medium text-danger transition-colors hover:bg-surface-2/60 disabled:opacity-50"
            >
              Supprimer
            </button>
            <button
              type="button"
              disabled={lifecyclePending}
              onClick={onPublish}
              className="rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
            >
              Publier
            </button>
          </div>
        </div>
      )}

      <header className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={
                recruiting
                  ? "rounded-md bg-success/15 px-2.5 py-1 text-xs font-medium text-success"
                  : "rounded-md bg-surface-3 px-2.5 py-1 text-xs font-medium text-muted"
              }
            >
              {status.label}
            </span>
            {listing.urgent && (
              <span className="rounded-md bg-warning/15 px-2.5 py-1 text-xs font-medium text-warning">
                Urgente
              </span>
            )}
            <span className="pl-1 text-xs text-muted">
              Publiée {formatRelativeTime(listing.createdAt)}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onEdit}
              className="rounded-full border border-border bg-surface-2 px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-3"
            >
              Modifier
            </button>
            <ListingActionsMenu
              listingId={listing.id}
              canClose={canClose}
              canCancel={canCancel}
              acting={acting}
              onAsk={onAsk}
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <h2 className="text-balance text-headline-md">{listing.title}</h2>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
            <div className="flex items-center gap-2">
              <CalendarIcon aria-hidden="true" className="size-4 text-muted" />
              <span className="text-sm text-foreground tabular-nums">
                {listing.dateRange ?? "À définir"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <UsersIcon aria-hidden="true" className="size-4 text-muted" />
              <span className="text-sm text-foreground tabular-nums">
                {listing.maxApplications
                  ? `${listing.applicationsCount} sur ${listing.maxApplications} poste${listing.maxApplications > 1 ? "s" : ""}`
                  : `${listing.applicationsCount} candidature${listing.applicationsCount > 1 ? "s" : ""}`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <StethoscopeIcon
                aria-hidden="true"
                className="size-4 text-muted"
              />
              <span className="text-sm text-foreground">
                {specialtyLabel(listing.specialty)}
              </span>
            </div>
          </div>
        </div>

        {(listingFeedback || listingActionError) && (
          <div className="flex flex-col gap-2">
            {listingFeedback && (
              <InlineAlert tone="success">{listingFeedback}</InlineAlert>
            )}
            {listingActionError && (
              <InlineAlert as="p" tone="danger">
                {listingActionError}
              </InlineAlert>
            )}
          </div>
        )}

        {asking && (
          <ListingActionConfirm
            action={asking}
            activeCount={listing.applicationsCount}
            acting={acting}
            onConfirm={asking === "close" ? onCloseListing : onCancelListing}
            onBack={() => onAsk(null)}
          />
        )}
      </header>

      <section
        id="listing-photos"
        aria-label="Photos de l'annonce"
        className="flex flex-col gap-4 border-t border-border pt-8"
      >
        {photosLoading ? (
          <p className="text-sm text-muted">Chargement des photos…</p>
        ) : (
          <PhotoUpload
            listingId={listing.id}
            initialPhotos={photos}
            heading="Photos du cabinet"
          />
        )}
      </section>

      <section
        aria-label="Candidatures reçues"
        className="flex flex-col gap-4 border-t border-border pt-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-headline-md">Candidatures reçues</h3>

          {!candidatesLoading && !candidatesError && candidates.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              {CANDIDATE_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={candidateFilter === filter.id}
                  onClick={() => setCandidateFilter(filter.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    candidateFilter === filter.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {filter.label} ({filterCounts[filter.id]})
                </button>
              ))}
            </div>
          )}
        </div>

        {candidatesLoading ? (
          <p className="flex items-center gap-2 py-6 text-sm text-muted">
            <FileTextIcon aria-hidden="true" className="size-4" />
            Chargement des candidatures…
          </p>
        ) : candidatesError ? (
          <div className="flex flex-col items-start gap-3">
            <InlineAlert as="p" tone="danger">
              {candidatesError}
            </InlineAlert>
            <button
              type="button"
              onClick={onRetryCandidates}
              className="text-sm font-medium text-primary hover:underline"
            >
              Réessayer
            </button>
          </div>
        ) : candidates.length === 0 ? (
          <EmptyState
            title="Aucune candidature"
            description={
              isDraft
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
    </div>
  );
}
