/**
 * Pure view-model of the pilotage's offer list — client-side search and sort
 * over the loaded page. Free of React so the specs run against it directly.
 */
import type { MyListing } from "./contracts";

export type PilotageSortKey = "recent" | "urgent" | "start";

export const PILOTAGE_SORT_OPTIONS = [
  { value: "recent", label: "Plus récentes" },
  { value: "urgent", label: "Urgence" },
  { value: "start", label: "Début" },
] as const;

/** Case-insensitive match on the posting's title. */
export function searchListings(
  listings: MyListing[],
  query: string,
): MyListing[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return listings;
  return listings.filter((listing) =>
    listing.title.toLowerCase().includes(needle),
  );
}

/** Urgency first, or by start date — otherwise the server's own order. */
export function sortPilotageListings(
  listings: MyListing[],
  sort: PilotageSortKey,
): MyListing[] {
  const sorted = [...listings];
  if (sort === "urgent") {
    sorted.sort((a, b) => Number(b.urgent) - Number(a.urgent));
  } else if (sort === "start") {
    sorted.sort(
      (a, b) =>
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
    );
  }
  return sorted;
}
