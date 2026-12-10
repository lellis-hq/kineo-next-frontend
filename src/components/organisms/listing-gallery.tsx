"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageIcon } from "@/components/atoms/icons";
import {
  type LightboxPhoto,
  PhotoLightbox,
} from "@/components/molecules/photo-lightbox";
import { cn } from "@/lib/cn";
import { fileUrl } from "@/lib/files";
import type { ApiStoredFile } from "@/lib/types/api";

/** The four thumbnails the mosaic shows beside the lead photo. */
const MAX_THUMBNAILS = 4;

/**
 * The practice's photos on a posting: a lead photo with up to four
 * thumbnails, and the full-screen viewer behind them. Photos are the only
 * data; the open photo is local UI state.
 */
export function ListingGallery({ photos }: { photos: ApiStoredFile[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (photos.length === 0) {
    return (
      <section
        aria-label="Galerie du cabinet"
        className="flex items-center gap-3 rounded-xl border border-border bg-surface p-6 text-sm text-muted"
      >
        <ImageIcon className="size-5 shrink-0" />
        Le cabinet n&apos;a pas encore ajouté de photo.
      </section>
    );
  }

  const items: LightboxPhoto[] = photos.map((photo) => ({
    id: photo.id,
    src: fileUrl(photo.id),
    alt: photo.originalName,
  }));
  const [lead, ...others] = items;
  if (!lead) {
    return null;
  }
  const thumbnails = others.slice(0, MAX_THUMBNAILS);

  return (
    <section aria-label="Galerie du cabinet" className="relative">
      <div
        className={cn(
          "grid gap-2 overflow-hidden rounded-xl border border-border bg-surface-2",
          thumbnails.length > 0 && "sm:grid-cols-4",
        )}
      >
        <button
          type="button"
          onClick={() => setOpenIndex(0)}
          aria-label={`Ouvrir la photo 1 : ${lead.alt}`}
          className={cn(
            "group relative h-64 overflow-hidden text-left focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset sm:h-[340px]",
            thumbnails.length > 0 && "sm:col-span-2 sm:row-span-2",
          )}
        >
          <Image
            src={lead.src}
            alt={lead.alt}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, 512px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </button>

        {thumbnails.map((photo, position) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setOpenIndex(position + 1)}
            aria-label={`Ouvrir la photo ${position + 2} : ${photo.alt}`}
            className={cn(
              "group relative hidden h-[166px] overflow-hidden text-left focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset sm:block",
              // The remaining column fills whatever the count leaves: one
              // photo fills both rows, two stack, three put a wide one first.
              thumbnails.length === 1 && "sm:col-span-2 sm:row-span-2",
              thumbnails.length === 2 && "sm:col-span-2",
              thumbnails.length === 3 && position === 0 && "sm:col-span-2",
            )}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              unoptimized
              sizes="256px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            {position === thumbnails.length - 1 && photos.length > 5 ? (
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-surface/35 transition-colors group-hover:bg-surface/20"
              />
            ) : null}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setOpenIndex(0)}
        className="absolute right-3 bottom-3 inline-flex items-center gap-2 rounded-full border border-border bg-surface/90 px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-3"
      >
        <ImageIcon className="size-4" />
        Voir les {photos.length} photos
      </button>

      {openIndex !== null ? (
        <PhotoLightbox
          photos={items}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      ) : null}
    </section>
  );
}
