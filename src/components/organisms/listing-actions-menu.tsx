"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MoreIcon } from "@/components/atoms/icons";
import type { ListingAction } from "@/components/organisms/listing-actions";

/**
 * The inspector's menu: the posting's secondary actions, from the public
 * page to the take-down asks. Owns its open state and closes on Escape.
 */
export function ListingActionsMenu({
  listingId,
  canClose,
  canCancel,
  acting,
  onAsk,
}: {
  listingId: string;
  canClose: boolean;
  canCancel: boolean;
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
        className="inline-flex size-8 items-center justify-center rounded-full border border-border bg-surface-2 text-muted transition-colors hover:text-foreground"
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
            className="menu-pop absolute top-full right-0 z-50 mt-2 w-52 rounded-card border border-border bg-surface-2 py-1"
          >
            <Link
              role="menuitem"
              href={`/listings/${listingId}`}
              className="block px-4 py-2 text-xs text-foreground transition-colors hover:bg-surface-3"
            >
              Voir l&apos;annonce publique
            </Link>
            <button
              type="button"
              role="menuitem"
              disabled={!canClose || acting}
              onClick={() => {
                setOpen(false);
                onAsk("close");
              }}
              className="block w-full px-4 py-2 text-left text-xs text-foreground transition-colors hover:bg-surface-3 disabled:opacity-50"
            >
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
              className="block w-full px-4 py-2 text-left text-xs text-danger transition-colors hover:bg-surface-3 disabled:opacity-50"
            >
              Annuler l&apos;annonce
            </button>
          </div>
        </>
      )}
    </div>
  );
}
