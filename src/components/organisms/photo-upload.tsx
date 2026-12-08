"use client";

/**
 * The owner's photo panel of one listing: a titled header row with the count
 * and the add control, a thumbnail grid with a delete control per photo, and
 * a drop-in area while the grid is empty. Writes go through the file service;
 * the backend keeps the authority on type, size and count.
 */

import { type DragEvent, useRef, useState } from "react";
import { Button } from "@/components/atoms/button";
import { ImageIcon, PlusIcon } from "@/components/atoms/icons";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { PendingButton } from "@/components/molecules/pending-button";
import { PhotoStrip } from "@/components/molecules/photo-strip";
import {
  fileErrorMessage,
  fileUrl,
  formatSize,
  IMAGE_ACCEPT,
  IMAGE_MAX_BYTES,
  LISTING_IMAGES_MAX,
  removeFile,
  uploadListingImages,
} from "@/lib/files";
import { useAsyncSubmit } from "@/lib/hooks/use-async-submit";
import type { ApiStoredFile } from "@/lib/types/api";

export function PhotoUpload({
  listingId,
  initialPhotos,
  heading,
}: {
  listingId: string;
  initialPhotos: ApiStoredFile[];
  heading: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState(initialPhotos);
  const [selected, setSelected] = useState<File[]>([]);
  const [pickError, setPickError] = useState("");
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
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
    const saved = await run(async () => {
      setPickError("");
      const created = await uploadListingImages(listingId, selected);
      setPhotos((current) => [...current, ...created]);
      setSelected([]);
      if (input.current) input.current.value = "";
    });
    return saved;
  }

  async function remove(id: string) {
    await run(async () => {
      await removeFile(id);
      setPhotos((current) => current.filter((photo) => photo.id !== id));
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <input
        ref={input}
        type="file"
        accept={IMAGE_ACCEPT}
        multiple
        className="hidden"
        aria-label="Choisir des photos"
        onChange={(event) => pick(event.target.files)}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h3 className="text-headline-md">{heading}</h3>
          <span className="font-data text-xs text-muted tabular-nums">
            {photos.length} / {LISTING_IMAGES_MAX}
          </span>
        </div>
        {photos.length > 0 && (
          <Button
            variant="outline"
            onClick={() => input.current?.click()}
            disabled={pending || remaining === 0}
            className="bg-surface-2 px-3.5 py-2 hover:bg-surface-3"
          >
            <PlusIcon className="size-4" />
            Ajouter
          </Button>
        )}
      </div>

      {photos.length === 0 ? (
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={pending}
          onDragEnter={onDragEnter}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={`flex flex-col items-center gap-1.5 rounded-control border border-dashed px-6 py-8 text-center transition-colors disabled:opacity-50 ${
            dragging
              ? "border-primary bg-surface-3/40"
              : "border-border bg-background/40 hover:border-primary/50 hover:bg-surface-3/40"
          }`}
        >
          <ImageIcon
            aria-hidden="true"
            className={`size-5 transition-colors ${dragging ? "text-primary" : "text-muted"}`}
          />
          <span className="text-sm font-medium text-foreground">
            {dragging ? "Déposez vos photos ici" : "Choisir des photos"}
          </span>
          <span className="text-xs text-faint">
            Glissez-déposez ou cliquez · JPEG, PNG ou WebP · jusqu&apos;à{" "}
            {LISTING_IMAGES_MAX} photos · {formatSize(IMAGE_MAX_BYTES)} par
            fichier.
          </span>
        </button>
      ) : (
        // biome-ignore lint/a11y/noStaticElementInteractions: drag is pointer-only; the Ajouter button above is the keyboard path
        <div
          onDragEnter={onDragEnter}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={`rounded-xl transition-shadow ${
            dragging ? "ring-2 ring-primary/40" : ""
          }`}
        >
          <PhotoStrip
            photos={photos.map((photo) => ({
              id: photo.id,
              url: fileUrl(photo.id),
              originalName: photo.originalName,
            }))}
            onRemove={(id) => void remove(id)}
          />
        </div>
      )}

      {selected.length > 0 && (
        <>
          <p className="text-xs text-muted">
            {selected.map((file) => file.name).join(", ")} ·{" "}
            {formatSize(selected.reduce((total, file) => total + file.size, 0))}
          </p>
          <PendingButton
            pending={pending}
            idleLabel="Ajouter"
            pendingLabel="Ajout…"
            onClick={() => void add()}
            className="w-fit px-4 py-2"
          />
        </>
      )}

      {(pickError || error) && (
        <InlineAlert as="p" tone="danger">
          {pickError || error}
        </InlineAlert>
      )}
    </div>
  );
}
