"use client";

import { useCallback, useState } from "react";
import { ListingDetailView } from "@/components/templates/listing-detail-view";
import { useListingAction } from "@/lib/hooks/use-listing-action";
import {
  ACTION_SUCCESS,
  fetchListingApplications,
  fetchMyListing,
  type MyListing,
  type ReceivedApplicationCounts,
} from "@/lib/listings";
import type { ApiStoredFile } from "@/lib/types/api";

/**
 * Orchestrator for /listings/mine/[id]. The page manages the posting itself —
 * photos, take-down — and shows the candidate flow's counters only; the
 * candidates are managed from the pilotage at /listings/mine. After a
 * take-down, the listing and the counters are re-read: both actions terminate
 * applications and recompute status server-side.
 */
export function ListingDetailContainer({
  listingId,
  initialListing,
  initialCounts,
  initialPhotos,
}: {
  listingId: string;
  initialListing: MyListing;
  initialCounts: ReceivedApplicationCounts;
  initialPhotos: ApiStoredFile[];
}) {
  const [listing, setListing] = useState<MyListing>(initialListing);
  const [counts, setCounts] =
    useState<ReceivedApplicationCounts>(initialCounts);

  const refresh = useCallback(async () => {
    const [freshListing, freshApplications] = await Promise.all([
      fetchMyListing(listingId),
      fetchListingApplications(listingId, { page: 1, limit: 1 }),
    ]);
    return { freshListing, counts: freshApplications.counts };
  }, [listingId]);

  const onSettled = useCallback(
    (fresh: Awaited<ReturnType<typeof refresh>>) => {
      setListing(fresh.freshListing);
      setCounts(fresh.counts);
    },
    [],
  );

  const action = useListingAction({ refresh, onSettled });

  return (
    <ListingDetailView
      listing={listing}
      counts={counts}
      photos={initialPhotos}
      acting={action.actingId === listingId}
      error={action.error?.message}
      feedback={action.feedback?.message}
      onClose={() => action.run(listingId, "close", ACTION_SUCCESS.close)}
      onCancel={() => action.run(listingId, "cancel", ACTION_SUCCESS.cancel)}
    />
  );
}
