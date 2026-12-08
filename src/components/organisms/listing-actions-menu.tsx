"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangleIcon,
  CheckIcon,
  ExternalLinkIcon,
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
  photosCount,
  recruiting,
  acting,
  onAsk,
}: {
  listingId: string;
  photosCount: number;
  recruiting: boolean;
  acting: boolean;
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
      <button
        type="button"
        aria-label="Plus d'actions sur l'annonce"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-surface-3 text-muted transition-colors hover:text-foreground"
      >
        <MoreIcon className="size-4" />
      </button>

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
            className="menu-pop absolute top-full right-0 z-50 mt-2 w-64 rounded-card border border-border bg-surface py-1.5 shadow-lg"
          >
            <Link
              role="menuitem"
              href={`/listings/${listingId}`}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground transition-colors hover:bg-surface-3"
            >
              <ExternalLinkIcon
                aria-hidden="true"
                className="size-4 text-muted"
              />
              Voir l&apos;annonce publique
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                document
                  .getElementById("listing-photos")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-surface-3"
            >
              <ImageIcon aria-hidden="true" className="size-4 text-muted" />
              Gérer les photos ({photosCount})
            </button>
            <div className="my-1 border-t border-border" />
            <button
              type="button"
              role="menuitem"
              disabled={!recruiting || acting}
              onClick={() => {
                setOpen(false);
                onAsk("close");
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-surface-3 disabled:opacity-50"
            >
              <CheckIcon aria-hidden="true" className="size-4 text-muted" />
              Clôturer l&apos;annonce
            </button>
            <button
              type="button"
              role="menuitem"
              disabled={!recruiting || acting}
              onClick={() => {
                setOpen(false);
                onAsk("cancel");
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-danger transition-colors hover:bg-surface-3 disabled:opacity-50"
            >
              <AlertTriangleIcon
                aria-hidden="true"
                className="size-4 text-danger"
              />
              Annuler l&apos;annonce
            </button>
          </div>
        </>
      )}
    </div>
  );
}
