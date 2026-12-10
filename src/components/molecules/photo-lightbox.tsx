"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconButton } from "@/components/atoms/icon-button";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
} from "@/components/atoms/icons";
import { cn } from "@/lib/cn";

export interface LightboxPhoto {
  id: string;
  src: string;
  alt: string;
}

/**
 * The full-screen photo viewer: one photo at a time, its caption and rank,
 * arrows, and a thumbnail strip. A modal `<dialog>` portaled to the body, like
 * `ConfirmDialog`; Escape and the backdrop close it, arrow keys move.
 */
export function PhotoLightbox({
  photos,
  index,
  onIndexChange,
  onClose,
}: {
  photos: LightboxPhoto[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const labelId = useId();
  const [container, setContainer] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setContainer(document.body);
  }, []);

  useEffect(() => {
    const dialog = ref.current;
    if (container && dialog && !dialog.open) {
      dialog.showModal();
    }
  }, [container]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowRight") {
        onIndexChange((index + 1) % photos.length);
      } else if (event.key === "ArrowLeft") {
        onIndexChange((index - 1 + photos.length) % photos.length);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [index, photos.length, onIndexChange]);

  if (!container || photos.length === 0) {
    return null;
  }

  const current = Math.min(index, photos.length - 1);
  const photo = photos[current];
  if (!photo) {
    return null;
  }

  return createPortal(
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes the dialog (onCancel); the backdrop click is a pointer-only convenience.
    <dialog
      ref={ref}
      aria-labelledby={labelId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(56rem,calc(100vw-2rem))] overflow-y-auto rounded-card border border-border bg-surface p-0 text-foreground backdrop:bg-foreground/80"
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-baseline gap-3">
            <span className="font-mono text-mono-md text-muted tabular-nums">
              {current + 1} / {photos.length}
            </span>
            <span id={labelId} className="truncate text-sm text-foreground">
              {photo.alt}
            </span>
          </div>
          <IconButton
            aria-label="Fermer la galerie"
            onClick={onClose}
            className="size-9 shrink-0 border border-border bg-surface-2"
          >
            <CloseIcon className="size-4" />
          </IconButton>
        </div>

        <div className="relative h-[420px] overflow-hidden rounded-xl border border-border bg-surface-2">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            unoptimized
            sizes="(max-width: 896px) 100vw, 896px"
            className="object-cover"
          />
          <IconButton
            aria-label="Photo précédente"
            onClick={() =>
              onIndexChange((current - 1 + photos.length) % photos.length)
            }
            className="absolute top-1/2 left-3 size-10 -translate-y-1/2 border border-border bg-surface/85 text-foreground hover:border-primary"
          >
            <ArrowLeftIcon className="size-5" />
          </IconButton>
          <IconButton
            aria-label="Photo suivante"
            onClick={() => onIndexChange((current + 1) % photos.length)}
            className="absolute top-1/2 right-3 size-10 -translate-y-1/2 border border-border bg-surface/85 text-foreground hover:border-primary"
          >
            <ArrowRightIcon className="size-5" />
          </IconButton>
        </div>

        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
          {photos.map((item, position) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Afficher la photo ${position + 1}`}
              aria-current={position === current ? "true" : undefined}
              onClick={() => onIndexChange(position)}
              className={cn(
                "relative h-12 overflow-hidden rounded-lg border transition-opacity",
                position === current
                  ? "border-primary opacity-100"
                  : "border-border opacity-60 hover:opacity-100",
              )}
            >
              <Image
                src={item.src}
                alt=""
                fill
                unoptimized
                sizes="10vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </dialog>,
    container,
  );
}
