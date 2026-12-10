import { PhotoUpload } from "@/components/organisms/photo-upload";
import type { ApiStoredFile } from "@/lib/types/api";

/** The selected listing's photo panel, with its own loading state. */
export function ListingPhotosSection({
  listingId,
  photos,
  loading,
}: {
  listingId: string;
  photos: ApiStoredFile[];
  loading: boolean;
}) {
  return (
    <section
      id="listing-photos"
      aria-label="Photos de l'annonce"
      className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-7"
    >
      {loading ? (
        <p className="text-sm text-muted">Chargement des photos…</p>
      ) : (
        <PhotoUpload
          listingId={listingId}
          initialPhotos={photos}
          heading="Photos du cabinet"
        />
      )}
    </section>
  );
}
