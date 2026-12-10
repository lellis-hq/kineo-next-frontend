"use client";

import { Button } from "@/components/atoms/button";
import { ImageIcon, PlusIcon } from "@/components/atoms/icons";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { PendingButton } from "@/components/molecules/pending-button";
import { PhotoStrip } from "@/components/molecules/photo-strip";
import {
  fileUrl,
  formatSize,
  IMAGE_ACCEPT,
  IMAGE_MAX_BYTES,
  LISTING_IMAGES_MAX,
} from "@/lib/files";
import { usePhotoUpload } from "@/lib/hooks/use-photo-upload";
import type { ApiStoredFile } from "@/lib/types/api";

/**
 * The owner's photo panel of one listing: a titled header row with the count
 * and the add control, a thumbnail grid with a delete control per photo, and
 * a drop-in area while the grid is empty. The writes live in `usePhotoUpload`.
 */
export function PhotoUpload({
  listingId,
  initialPhotos,
  heading,
}: {
  listingId: string;
  initialPhotos: ApiStoredFile[];
  heading: string;
}) {
  const {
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
  } = usePhotoUpload({ listingId, initialPhotos });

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
          <h3 className="text-title-lg">{heading}</h3>
          <span className="font-data text-label-sm text-muted tabular-nums">
            {photos.length} / {LISTING_IMAGES_MAX}
          </span>
        </div>
        {photos.length > 0 && (
          <Button
            variant="outline"
            onClick={() => input.current?.click()}
            disabled={pending || remaining === 0}
            className="rounded-full bg-surface-2 px-3.5 py-1.5 text-label-sm hover:border-primary hover:bg-surface-2"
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
