import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Tone } from "@/lib/ui-tokens";

/** The filled inks of the status pills: one solid color per tone. */
const FILL_CLASSES: Record<Tone, string> = {
  neutral: "bg-surface-3 text-muted",
  info: "bg-info text-surface",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  danger: "bg-danger text-danger-foreground",
};

/**
 * A filled status pill — the raised flags of headers and highlight cards,
 * where a boxed badge would read as noise.
 */
export function Pill({
  tone,
  className,
  children,
}: {
  tone: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium",
        FILL_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
