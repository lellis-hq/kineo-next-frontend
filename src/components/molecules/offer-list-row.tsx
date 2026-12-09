import { LISTING_STATUS_META, type MyListing } from "@/lib/listings";

/**
 * One offer of the pilotage's left list, as a selectable card: the selection
 * fills it, the others stay on the page background until hovered.
 */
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
  const isDraft = listing.status === "DRAFT";

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`flex w-full flex-col gap-1 rounded-xl border p-5 text-left transition-colors ${
        selected
          ? "border-primary/40 bg-surface ring-1 ring-primary/15"
          : "border-border bg-surface-2/60 hover:border-border-strong hover:bg-surface-2"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-xs font-medium ${recruiting ? "text-success" : "text-muted"}`}
        >
          {status.label}
          {listing.urgent ? " \u00b7 Urgente" : ""}
        </span>
        <span
          className={`shrink-0 font-data text-xs tabular-nums ${recruiting ? "text-primary" : "text-muted"}`}
        >
          {listing.applicationsCount}{" "}
          {listing.applicationsCount > 1 ? "candidatures" : "candidature"}
        </span>
      </div>
      <span
        className={`line-clamp-2 text-title-lg ${isDraft ? "text-muted" : "text-foreground"}`}
      >
        {listing.title}
      </span>
      <span className="text-xs text-muted tabular-nums">
        {listing.dateRange ?? "P\u00e9riode \u00e0 d\u00e9finir"}
      </span>
    </button>
  );
}
