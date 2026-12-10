"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { IconButton } from "@/components/atoms/icon-button";
import {
  ArrowUpRightIcon,
  CheckIcon,
  CloseIcon,
  ImageIcon,
  MoreIcon,
} from "@/components/atoms/icons";
import type { ListingAction } from "@/components/organisms/listing-actions";

/**
 * The inspector's menu: the posting's secondary actions, from the public
 * page to the take-down asks. Owns its open state and closes on Escape.
 */
export function ListingActionsMenu({
  listingId,
  photoCount,
  canClose,
  canCancel,
  acting,
  onManagePhotos,
  onAsk,
}: {
  listingId: string;
  /** Shown beside the photos entry; omitted, no count is drawn. */
  photoCount?: number;
  canClose: boolean;
  canCancel: boolean;
  acting: boolean;
  /** Provided by the orchestrator that owns the photos section beside this menu. */
  onManagePhotos?: () => void;
  /** Opens the take-down confirmation for close or cancel. */
  onAsk: (action: ListingAction) => void;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="relative">
      <IconButton
        aria-label="Plus d'actions sur l'annonce"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={`size-9 border bg-surface-2 ${open ? "border-primary" : "border-border"}`}
      >
        <MoreIcon className="size-4" />
      </IconButton>

      {open && (
        <>
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />
          <div
            role="menu"
            aria-label="Actions sur l'annonce"
            className="menu-pop absolute top-full right-0 z-50 mt-2 w-52 rounded-card border border-border bg-surface-2 py-1.5"
          >
            <Link
              role="menuitem"
              href={`/listings/${listingId}`}
              className="flex items-center gap-3 px-4 py-2.5 text-xs text-foreground transition-colors hover:bg-surface-3"
            >
              <ArrowUpRightIcon
                aria-hidden="true"
                className="size-4 text-muted"
              />
              Voir l&apos;annonce publique
            </Link>
            {onManagePhotos ? (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onManagePhotos();
                }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-xs text-foreground transition-colors hover:bg-surface-3"
              >
                <ImageIcon aria-hidden="true" className="size-4 text-muted" />
                Gérer les photos
                {photoCount !== undefined ? ` (${photoCount})` : ""}
              </button>
            ) : null}
            <div className="my-1 border-t border-border" />
            <button
              type="button"
              role="menuitem"
              disabled={!canClose || acting}
              onClick={() => {
                setOpen(false);
                onAsk("close");
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-xs text-foreground transition-colors hover:bg-surface-3 disabled:opacity-50"
            >
              <CheckIcon aria-hidden="true" className="size-4 text-muted" />
              Clôturer l&apos;annonce
            </button>
            <button
              type="button"
              role="menuitem"
              disabled={!canCancel || acting}
              onClick={() => {
                setOpen(false);
                onAsk("cancel");
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-xs text-danger transition-colors hover:bg-surface-3 disabled:opacity-50"
            >
              <CloseIcon aria-hidden="true" className="size-4" />
              Annuler l&apos;annonce
            </button>
          </div>
        </>
      )}
    </div>
  );
}
