import { Button } from "@/components/atoms/button";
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
  photoCount,
  onManagePhotos,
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
}: {
  listing: MyListing;
  photoCount?: number;
  onManagePhotos?: () => void;
} & ListingInspectorLifecycleProps) {
  const status = LISTING_STATUS_META[listing.status];
  const recruiting = RECRUITING_STATUSES.has(listing.status);
  const canClose = CLOSABLE_LISTING_STATUSES.has(listing.status);
  const canCancel = CANCELABLE_LISTING_STATUSES.has(listing.status);
  const isDraft = listing.status === "DRAFT";

  return (
    <>
      {isDraft && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/40 bg-primary-container px-5 py-4">
          <span className="text-sm font-medium text-on-primary-container">
            Brouillon — non visible publiquement
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              disabled={lifecyclePending}
              onClick={onDelete}
              className="rounded-full border-border bg-background px-3.5 py-2 text-label-sm text-danger hover:bg-surface-2 hover:text-danger"
            >
              Supprimer
            </Button>
            <Button
              disabled={lifecyclePending}
              onClick={onPublish}
              className="rounded-full px-4 py-2 text-label-sm"
            >
              Publier
            </Button>
          </div>
        </div>
      )}

      <header className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={
                recruiting
                  ? "rounded-md bg-success/15 px-2.5 py-1 text-label-sm text-success"
                  : "rounded-md bg-surface-3 px-2.5 py-1 text-label-sm text-muted"
              }
            >
              {status.label}
            </span>
            {listing.urgent && (
              <span className="rounded-md bg-warning/15 px-2.5 py-1 text-label-sm text-warning">
                Urgente
              </span>
            )}
            <span className="pl-1 text-xs text-muted">
              Publiée {formatRelativeTime(listing.createdAt)}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="secondary"
              onClick={onEdit}
              className="rounded-full px-4 py-1.5 text-label-sm hover:border-primary"
            >
              Modifier
            </Button>
            <ListingActionsMenu
              listingId={listing.id}
              photoCount={photoCount}
              onManagePhotos={onManagePhotos}
              canClose={canClose}
              canCancel={canCancel}
              acting={acting}
              onAsk={onAsk}
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-balance text-headline-md">{listing.title}</h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-2.5 rounded-lg bg-surface-2 px-4 py-3">
            <CalendarIcon aria-hidden="true" className="size-4 text-primary" />
            <span className="text-xs text-foreground tabular-nums">
              {listing.dateRange ?? "À définir"}
            </span>
          </div>
          <div className="flex items-center gap-2.5 rounded-lg bg-surface-2 px-4 py-3">
            <UsersIcon aria-hidden="true" className="size-4 text-primary" />
            <span className="text-xs text-foreground tabular-nums">
              {listing.maxApplications
                ? `${listing.applicationsCount} sur ${listing.maxApplications} poste${listing.maxApplications > 1 ? "s" : ""}`
                : `${listing.applicationsCount} candidature${listing.applicationsCount > 1 ? "s" : ""}`}
            </span>
          </div>
          <div className="flex items-center gap-2.5 rounded-lg bg-surface-2 px-4 py-3">
            <StethoscopeIcon
              aria-hidden="true"
              className="size-4 text-primary"
            />
            <span className="text-xs text-foreground">
              {specialtyLabel(listing.specialty)}
            </span>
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
