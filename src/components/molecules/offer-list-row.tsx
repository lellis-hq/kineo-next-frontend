import { LISTING_STATUS_META, type MyListing } from "@/lib/listings";

/** One offer of the pilotage's left list, as a selectable row. */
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
