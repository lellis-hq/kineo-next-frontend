"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchListingImages } from "@/lib/files";
import type { ApiStoredFile } from "@/lib/types/api";

/**
 * The photos of the selected listing: loaded on selection, reloaded by the
 * caller after an upload or a delete. A failed load reads as "no photos"
 * rather than an error state — the uploader is the recovery path.
 */
export function useListingPhotos(listingId: string | null) {
  const [photos, setPhotos] = useState<ApiStoredFile[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!listingId) return;
    let cancelled = false;
    setLoading(true);
    fetchListingImages(listingId)
      .then((files) => {
        if (!cancelled) setPhotos(files);
      })
      .catch(() => {
        if (!cancelled) setPhotos([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [listingId]);

  const reload = useCallback(async () => {
    if (!listingId) return;
    try {
      setPhotos(await fetchListingImages(listingId));
    } catch {
      setPhotos([]);
    }
  }, [listingId]);

  return { photos, loading, reload };
}
