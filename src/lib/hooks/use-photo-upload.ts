"use client";

import { type DragEvent, useRef, useState } from "react";
import {
  fileErrorMessage,
  formatSize,
  IMAGE_MAX_BYTES,
  LISTING_IMAGES_MAX,
  removeFile,
  uploadListingImages,
} from "@/lib/files";
import { useAsyncSubmit } from "@/lib/hooks/use-async-submit";
import type { ApiStoredFile } from "@/lib/types/api";

/**
 * The owner's photo panel writes and local state: the picked files, the drag
 * depth, the upload/removal sequence and the refusals. The backend keeps the
 * authority on type, size and count.
 */
export function usePhotoUpload({
  listingId,
  initialPhotos,
}: {
  listingId: string;
  initialPhotos: ApiStoredFile[];
}) {
  const input = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [photos, setPhotos] = useState(initialPhotos);
  const [selected, setSelected] = useState<File[]>([]);
  const [pickError, setPickError] = useState("");
  const [dragging, setDragging] = useState(false);
  const { pending, error, run } = useAsyncSubmit(fileErrorMessage);

  const remaining = LISTING_IMAGES_MAX - photos.length;

  function onDragEnter(event: DragEvent) {
    event.preventDefault();
    dragDepth.current += 1;
    setDragging(true);
  }

  function onDragLeave() {
    dragDepth.current -= 1;
    if (dragDepth.current <= 0) {
      dragDepth.current = 0;
      setDragging(false);
    }
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    pick(event.dataTransfer.files);
  }

  function pick(files: FileList | null) {
    setPickError("");
    if (!files || files.length === 0) return;
    const chosen = Array.from(files);
    const tooMany = chosen.length > remaining;
    const tooLarge = chosen.some((file) => file.size > IMAGE_MAX_BYTES);
    const wrongType = chosen.some((file) => !file.type.startsWith("image/"));
    if (tooMany || tooLarge || wrongType) {
      setPickError(
        tooMany
          ? `Vous pouvez ajouter au plus ${remaining} photo${remaining > 1 ? "s" : ""} à cette annonce.`
          : tooLarge
            ? `Chaque photo doit faire moins de ${formatSize(IMAGE_MAX_BYTES)}.`
            : "Seuls les fichiers JPEG, PNG et WebP sont acceptés.",
      );
      return;
    }
    setSelected(chosen);
  }

  async function add() {
    return run(async () => {
      setPickError("");
      const created = await uploadListingImages(listingId, selected);
      setPhotos((current) => [...current, ...created]);
      setSelected([]);
      if (input.current) input.current.value = "";
    });
  }

  async function remove(id: string) {
    await run(async () => {
      await removeFile(id);
      setPhotos((current) => current.filter((photo) => photo.id !== id));
    });
  }

  return {
    input,
    photos,
    selected,
    pickError,
    dragging,
    pending,
    error,
    remaining,
    onDragEnter,
    onDragLeave,
    onDrop,
    pick,
    add,
    remove,
  };
}
