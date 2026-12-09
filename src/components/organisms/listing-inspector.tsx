import type { MyListing } from "@/lib/listings";
import type { ApiStoredFile } from "@/lib/types/api";
import {
  type ListingCandidatesProps,
  ListingCandidatesSection,
} from "./listing-candidates-section";
import {
  ListingInspectorHeader,
  type ListingInspectorLifecycleProps,
} from "./listing-inspector-header";
import { ListingPhotosSection } from "./listing-photos-section";

/**
 * The pilotage split's right half: the selected listing's facts and
 * lifecycle, its photos, then its candidates. Each block lives in its own
 * organism; this one composes them.
 */
export function ListingInspector({
  listing,
  photos,
  photosLoading,
  lifecycle,
  candidates,
}: {
  listing: MyListing;
  photos: ApiStoredFile[];
  photosLoading: boolean;
  lifecycle: ListingInspectorLifecycleProps;
  candidates: ListingCandidatesProps;
}) {
  return (
    <div className="row-enter scrollbar-quiet flex flex-col gap-8 rounded-xl border border-border bg-surface p-6 sm:p-8 lg:max-h-[calc(100dvh-7rem-env(safe-area-inset-top))] lg:overflow-y-auto">
      <ListingInspectorHeader listing={listing} {...lifecycle} />
      <ListingPhotosSection
        listingId={listing.id}
        photos={photos}
        loading={photosLoading}
      />
      <ListingCandidatesSection listing={listing} {...candidates} />
    </div>
  );
}
