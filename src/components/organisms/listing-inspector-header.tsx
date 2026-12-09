import {
  CalendarIcon,
  StethoscopeIcon,
  UsersIcon,
} from "@/components/atoms/icons";
import { InlineAlert } from "@/components/molecules/inline-alert";
import {
  type ListingAction,
  ListingActionConfirm,
} from "@/components/organisms/listing-actions";
import { ListingActionsMenu } from "@/components/organisms/listing-actions-menu";
import { formatRelativeTime } from "@/lib/format";
import {
  CANCELABLE_LISTING_STATUSES,
  CLOSABLE_LISTING_STATUSES,
  LISTING_STATUS_META,
  type MyListing,
  RECRUITING_STATUSES,
  specialtyLabel,
} from "@/lib/listings";

export interface ListingInspectorLifecycleProps {
  feedback?: string;
  error?: string;
  acting: boolean;
  /** The take-down action awaiting its confirmation. */
  asking: ListingAction | null;
  onAsk: (action: ListingAction | null) => void;
  onEdit: () => void;
  onPublish: () => void;
  onDelete: () => void;
  onCloseListing: () => void;
  onCancelListing: () => void;
  lifecyclePending: boolean;
}

/** The selected listing's draft banner, facts and lifecycle actions. */
export function ListingInspectorHeader({
  listing,
  feedback,
  error,
  acting,
  asking,
  onAsk,
  onEdit,
  onPublish,
  onDelete,
  onCloseListing,
  onCancelListing,
  lifecyclePending,
}: { listing: MyListing } & ListingInspectorLifecycleProps) {
  const status = LISTING_STATUS_META[listing.status];
  const recruiting = RECRUITING_STATUSES.has(listing.status);
  const canClose = CLOSABLE_LISTING_STATUSES.has(listing.status);
  const canCancel = CANCELABLE_LISTING_STATUSES.has(listing.status);
  const isDraft = listing.status === "DRAFT";

  return (
    <>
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

        {(feedback || error) && (
          <div className="flex flex-col gap-2">
            {feedback && <InlineAlert tone="success">{feedback}</InlineAlert>}
            {error && (
              <InlineAlert as="p" tone="danger">
                {error}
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
    </>
  );
}
