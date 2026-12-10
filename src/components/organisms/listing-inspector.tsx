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
    <div className="row-enter flex flex-col gap-6">
      <ListingInspectorHeader
        listing={listing}
        photoCount={photos.length}
        onManagePhotos={() =>
          document
            .getElementById("listing-photos")
            ?.scrollIntoView({ behavior: "smooth", block: "start" })
        }
        {...lifecycle}
      />
      <ListingPhotosSection
        listingId={listing.id}
        photos={photos}
        loading={photosLoading}
      />
      <ListingCandidatesSection listing={listing} {...candidates} />
    </div>
  );
}
