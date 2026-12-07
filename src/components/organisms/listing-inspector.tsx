import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/atoms/avatar";
import { Badge } from "@/components/atoms/badge";
import {
  AlertTriangleIcon,
  CheckIcon,
  ExternalLinkIcon,
  FileTextIcon,
  ImageIcon,
  MoreIcon,
} from "@/components/atoms/icons";
import { EmptyState } from "@/components/molecules/empty-state";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { VerifiedBadge } from "@/components/molecules/verified-badge";
import {
  type ListingAction,
  ListingActionConfirm,
} from "@/components/organisms/listing-actions";
import { PhotoUpload } from "@/components/organisms/photo-upload";
import { isAwaitingDecision, STATUS_META } from "@/lib/applications";
import { formatRelativeTime } from "@/lib/format";
import {
  LISTING_STATUS_META,
  type MyListing,
  RECRUITING_STATUSES,
  type ReceivedApplication,
  receivedDecisionLabel,
  specialtyLabel,
} from "@/lib/listings";
import type { ApiStoredFile } from "@/lib/types/api";

/**
 * The pilotage split's two halves: the light offer list on the left, and the
 * inspector that breathes on the right — the selected listing's facts, then
 * its candidates, each with their message and the one-click decisions.
 */

/** One offer of the left list, as a selectable row. */
export function OfferListRow({
  listing,
  selected,
  onSelect,
}: {
  listing: MyListing;
  selected: boolean;
  onSelect: () => void;
}) {
  const status = LISTING_STATUS_META[listing.status];
  const recruiting = status.recruiting;

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`flex w-full flex-col gap-2 border-l-4 p-5 text-left transition-colors ${
        selected
          ? "border-l-primary bg-surface-3"
          : "border-l-transparent hover:bg-surface-3"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-xs font-medium ${
            recruiting ? "text-success" : "text-muted"
          }`}
        >
          {status.label}
        </span>
        {listing.applicationsCount > 0 ? (
          <span
            className={`rounded-full px-2.5 py-0.5 font-data text-xs tabular-nums ${
              recruiting
                ? "bg-primary text-primary-foreground"
                : "bg-surface-3 text-muted"
            }`}
          >
            {listing.applicationsCount}{" "}
            {listing.applicationsCount > 1 ? "candidatures" : "candidature"}
          </span>
        ) : (
          <span className="font-data text-xs text-muted tabular-nums">
            0 reçue
          </span>
        )}
      </div>
      <span className="line-clamp-2 font-medium text-title-md text-foreground">
        {listing.title}
      </span>
      <span className="text-xs text-muted tabular-nums">
        {listing.dateRange ?? "Période à définir"}
        {listing.urgent ? " · Urgente" : ""}
      </span>
    </button>
  );
}

/** One candidate of the inspector, above their quick decisions. */
function CandidateRow({
  application,
  onOpenDossier,
  onShortlist,
  onReject,
  busy,
}: {
  application: ReceivedApplication;
  onOpenDossier: () => void;
  onShortlist: () => void;
  onReject: () => void;
  busy: boolean;
}) {
  const { applicant } = application;
  const deciding = isAwaitingDecision(application.status);
  const status = STATUS_META[application.status];

  return (
    <article className="flex flex-col gap-3 py-5 first:pt-1 last:pb-0">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-3.5">
          <Avatar
            name={applicant.displayName}
            image={applicant.image}
            className="size-11 shrink-0"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-title-md font-medium text-foreground">
                {applicant.displayName}
              </span>
              {!application.viewed && (
                <Badge tone="info" className="font-medium">
                  Nouveau
                </Badge>
              )}
              {applicant.verified && <VerifiedBadge label="RPPS vérifié" />}
            </div>
            <span className="text-sm text-muted">
              {specialtyLabel(applicant.specialty)}
              {applicant.city ? ` · ${applicant.city}` : ""}
            </span>
          </div>
        </div>
        <span className="shrink-0 font-data text-xs text-muted tabular-nums">
          {application.submittedLabel}
        </span>
      </div>

      {application.message && (
        <p className="line-clamp-2 leading-relaxed text-sm text-muted">
          «&nbsp;{application.message}&nbsp;»
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenDossier}
          className="text-sm font-medium text-primary hover:underline"
        >
          Voir le dossier
        </button>
        {deciding ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={onReject}
              className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground disabled:opacity-50"
            >
              Décliner
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onShortlist}
              className="rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
            >
              {application.status === "PENDING" ? "Retenir" : "Accepter"}
            </button>
          </div>
        ) : (
          <Badge tone={status.badgeTone}>
            {receivedDecisionLabel(application)}
          </Badge>
        )}
      </div>
    </article>
  );
}

/**
 * The right half: the selected listing's facts, its candidate flow, its photos
 * and its whole lifecycle — draft banner, edit, and the actions menu.
 */
const CANDIDATE_FILTERS = [
  { id: "all", label: "Tous" },
  { id: "new", label: "Nouveaux" },
  { id: "shortlisted", label: "Retenus" },
] as const;

type CandidateFilter = (typeof CANDIDATE_FILTERS)[number]["id"];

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
  const [menuOpen, setMenuOpen] = useState(false);
  const [candidateFilter, setCandidateFilter] =
    useState<CandidateFilter>("all");

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const newCount = candidates.filter(
    (candidate) => candidate.status === "PENDING" && !candidate.viewed,
  ).length;
  const shortlistedCount = candidates.filter(
    (candidate) => candidate.status === "SHORTLISTED",
  ).length;
  const filterCounts: Record<CandidateFilter, number> = {
    all: candidates.length,
    new: newCount,
    shortlisted: shortlistedCount,
  };
  const shownCandidates = candidates.filter((candidate) => {
    if (candidateFilter === "new") {
      return candidate.status === "PENDING" && !candidate.viewed;
    }
    if (candidateFilter === "shortlisted") {
      return candidate.status === "SHORTLISTED";
    }
    return true;
  });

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

          <div className="relative flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onEdit}
              className="rounded-full border border-border bg-surface-3 px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-3/70"
            >
              Éditer
            </button>
            <button
              type="button"
              aria-label="Plus d'actions sur l'annonce"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-surface-3 text-muted transition-colors hover:text-foreground"
            >
              <MoreIcon className="size-4" />
            </button>

            {menuOpen && (
              <>
                <button
                  type="button"
                  aria-label="Fermer le menu"
                  onClick={() => setMenuOpen(false)}
                  className="fixed inset-0 z-40 cursor-default"
                />
                <div
                  role="menu"
                  aria-label="Actions sur l'annonce"
                  className="absolute top-full right-0 z-50 mt-2 w-64 rounded-card border border-border bg-surface py-1.5 shadow-lg"
                >
                  <Link
                    role="menuitem"
                    href={`/listings/${listing.id}`}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground transition-colors hover:bg-surface-3"
                  >
                    <ExternalLinkIcon
                      aria-hidden="true"
                      className="size-4 text-muted"
                    />
                    Voir l&apos;annonce publique
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      document
                        .getElementById("listing-photos")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-surface-3"
                  >
                    <ImageIcon
                      aria-hidden="true"
                      className="size-4 text-muted"
                    />
                    Gérer les photos ({photos.length})
                  </button>
                  <div className="my-1 border-t border-border" />
                  <button
                    type="button"
                    role="menuitem"
                    disabled={!recruiting || acting}
                    onClick={() => {
                      setMenuOpen(false);
                      onAsk("close");
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-surface-3 disabled:opacity-50"
                  >
                    <CheckIcon
                      aria-hidden="true"
                      className="size-4 text-muted"
                    />
                    Clôturer l&apos;annonce
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={!recruiting || acting}
                    onClick={() => {
                      setMenuOpen(false);
                      onAsk("cancel");
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-danger transition-colors hover:bg-surface-3 disabled:opacity-50"
                  >
                    <AlertTriangleIcon
                      aria-hidden="true"
                      className="size-4 text-danger"
                    />
                    Annuler l&apos;annonce
                  </button>
                </div>
              </>
            )}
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
