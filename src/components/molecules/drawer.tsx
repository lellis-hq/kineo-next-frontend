"use client";

import {
  type AnimationEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { CloseIcon } from "@/components/atoms/icons";
import { cn } from "@/lib/cn";

/**
 * The closing animation's run time, plus a frame of margin: the JS unmount
 * waits for it so the panel is seen sliding out. `animationend` is the
 * primary signal; the timeout only covers the zero-duration case (reduced
 * motion), where the event does not fire.
 */
const CLOSE_MS = 180;

/**
 * The shared retractable drawer: a fading veil, a panel that slides in from
 * the right and slides back out before unmounting. Escape and the veil close
 * it; with `closeDisabled` they are ignored while the content says so (a
 * pending save). Only transform and opacity move.
 */
export function Drawer({
  label,
  onClose,
  closeDisabled = false,
  className,
  children,
}: {
  /** The dialog's accessible name; also the veil/close buttons' labels. */
  label: string;
  onClose: () => void;
  /** Blocks Escape and the veil (a pending submit); the close button stays live. */
  closeDisabled?: boolean;
  /** Extra classes for the panel (its rhythm), merged over the shell's own. */
  className?: string;
  children: ReactNode;
}) {
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const closingRef = useRef(false);

  // The page behind the veil must not scroll or rubber-band while open.
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !closeDisabled) requestClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    };
  });

  function requestClose() {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, CLOSE_MS);
  }

  function handleAnimationEnd(event: AnimationEvent<HTMLDivElement>) {
    if (
      closingRef.current &&
      event.target === event.currentTarget &&
      event.animationName === "kineo-veil-out"
    ) {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
      onClose();
    }
  }

  return (
    <div
      className={cn(
        "drawer-veil fixed inset-0 z-50 flex items-center justify-end bg-background/70 p-0 sm:p-4",
        closing && "drawer-closing pointer-events-none",
      )}
      onAnimationEnd={handleAnimationEnd}
    >
      <button
        type="button"
        aria-label={`Fermer ${label}`}
        onClick={() => {
          if (!closeDisabled) requestClose();
        }}
        className="absolute inset-0 cursor-default"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={cn(
          "drawer-panel relative flex max-h-full w-full max-w-lg flex-col overflow-y-auto rounded-none border border-border bg-surface-2 p-6 sm:rounded-card sm:p-8",
          closing && "drawer-closing",
          className,
        )}
      >
        <button
          type="button"
          onClick={requestClose}
          aria-label={`Fermer ${label}`}
          className="absolute right-6 top-6 inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface-3 text-muted transition-colors hover:text-foreground"
        >
          <CloseIcon className="size-4" />
        </button>
        {children}
      </aside>
    </div>
  );
}
