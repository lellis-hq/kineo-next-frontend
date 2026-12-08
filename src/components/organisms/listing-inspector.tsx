import { useState } from "react";
import { Badge } from "@/components/atoms/badge";
import { AlertTriangleIcon, FileTextIcon } from "@/components/atoms/icons";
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
  CANDIDATE_FILTERS,
  type CandidateFilter,
  candidateFilterCounts,
  filterCandidates,
  LISTING_STATUS_META,
  type MyListing,
  RECRUITING_STATUSES,
  type ReceivedApplication,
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
  onRetryCandidates,
  photos,
  photosLoading,
  busy,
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
  onReject,
}: {
  listing: MyListing;
  candidates: ReceivedApplication[];
  candidatesLoading: boolean;
  candidatesError: string | null;
  onRetryCandidates: () => void;
  photos: ApiStoredFile[];
  photosLoading: boolean;
  busy: boolean;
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
  onReject: (application: ReceivedApplication) => void;
}) {
  const status = LISTING_STATUS_META[listing.status];
  const recruiting = RECRUITING_STATUSES.has(listing.status);
  const isDraft = listing.status === "DRAFT";
  const [candidateFilter, setCandidateFilter] =
    useState<CandidateFilter>("all");

  const filterCounts = candidateFilterCounts(candidates);
  const newCount = filterCounts.new;
  const shownCandidates = filterCandidates(candidates, candidateFilter);

  return (
    <div className="flex flex-col gap-6 rounded-card border border-border bg-surface-2 p-6 sm:p-8">
      {isDraft && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-primary/40 bg-primary/10 px-4 py-3">
          <span className="text-sm font-medium text-foreground">
            Brouillon — non visible publiquement
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={lifecyclePending}
              onClick={onDelete}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-danger transition-colors hover:bg-danger/10 disabled:opacity-50"
            >
              Supprimer
            </button>
            <button
              type="button"
              disabled={lifecyclePending}
              onClick={onPublish}
              className="rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
            >
              Publier
            </button>
          </div>
        </div>
      )}

      <header className="flex flex-col gap-4 border-b border-border pb-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={status.tone} className="font-medium">
                {status.label}
              </Badge>
              {listing.urgent && (
                <span className="inline-flex items-center gap-1 rounded-full bg-surface-3 px-3 py-1 text-xs font-medium text-warning">
                  <AlertTriangleIcon aria-hidden="true" className="size-3.5" />
                  Urgente
                </span>
              )}
              <span className="font-data text-xs text-muted tabular-nums">
                Publiée {formatRelativeTime(listing.createdAt)}
              </span>
            </div>
            <h2 className="text-balance text-headline">{listing.title}</h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onEdit}
              className="rounded-full border border-border bg-surface-3 px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-3/70"
            >
              Éditer
            </button>
            <ListingActionsMenu
              listingId={listing.id}
              photosCount={photos.length}
              recruiting={recruiting}
              acting={acting}
              onAsk={onAsk}
            />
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

        {recruiting && asking && (
          <ListingActionConfirm
            action={asking}
            activeCount={listing.applicationsCount}
            acting={acting}
            onConfirm={asking === "close" ? onCloseListing : onCancelListing}
            onBack={() => onAsk(null)}
          />
        )}

        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-1">
          <div className="flex flex-col">
            <span className="text-xs text-muted">Période</span>
            <span className="text-sm font-medium text-foreground tabular-nums">
              {listing.dateRange ?? "À définir"}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-muted">Capacité</span>
            <span className="text-sm font-medium text-foreground tabular-nums">
              {listing.maxApplications
                ? `${listing.applicationsCount} sur ${listing.maxApplications} poste${listing.maxApplications > 1 ? "s" : ""}`
                : `${listing.applicationsCount} candidature${listing.applicationsCount > 1 ? "s" : ""}`}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-muted">Spécialité</span>
            <span className="text-sm font-medium text-foreground">
              {specialtyLabel(listing.specialty)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-muted">Photos</span>
            <span className="text-sm font-medium text-foreground tabular-nums">
              {photos.length} ajoutée{photos.length > 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </header>

      <section aria-label="Candidatures reçues" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-headline-md">Candidatures reçues</h3>
          {newCount > 0 && (
            <span className="text-sm text-primary">
              {newCount} nouveau{newCount > 1 ? "x" : ""} profil
              {newCount > 1 ? "s" : ""} à examiner
            </span>
          )}
        </div>

        {!candidatesLoading && !candidatesError && candidates.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {CANDIDATE_FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                aria-pressed={candidateFilter === filter.id}
                onClick={() => setCandidateFilter(filter.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  candidateFilter === filter.id
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-surface text-muted hover:text-foreground"
                }`}
              >
                {filter.label} ({filterCounts[filter.id]})
              </button>
            ))}
          </div>
        )}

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
          <p className="py-4 text-sm text-muted">
            Aucun candidat dans ce filtre.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {shownCandidates.map((candidate) => (
              <CandidateRow
                key={candidate.id}
                application={candidate}
                busy={busy}
                onOpenDossier={() => onOpenDossier(candidate)}
                onShortlist={() => onShortlist(candidate)}
                onReject={() => onReject(candidate)}
              />
            ))}
          </div>
        )}
      </section>

      <section
        id="listing-photos"
        aria-label="Photos de l'annonce"
        className="flex flex-col gap-4 border-t border-border pt-6"
      >
        <h3 className="text-headline-md">Photos de l&apos;annonce</h3>
        {photosLoading ? (
          <p className="text-sm text-muted">Chargement des photos…</p>
        ) : (
          <PhotoUpload listingId={listing.id} initialPhotos={photos} />
        )}
      </section>
    </div>
  );
}
