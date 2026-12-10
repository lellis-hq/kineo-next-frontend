import { ZapIcon } from "@/components/atoms/icons";

/**
 * One filter pill with its count, filled when active. `as` picks the
 * semantics: a real tab (`role="tab"`, for a tablist of page filters) or a
 * pressed toggle button (the default).
 */
export function FilterTab({
  label,
  count,
  active,
  urgent = false,
  onClick,
  as = "toggle",
}: {
  label: string;
  /** Omitted, no count badge is drawn. */
  count?: number;
  active: boolean;
  /** Prefixes the pill with the urgency bolt. */
  urgent?: boolean;
  onClick: () => void;
  as?: "tab" | "toggle";
}) {
  return (
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: role="tab" is set when `as` is "tab"; the analyzer cannot see the conditional role.
    <button
      type="button"
      role={as === "tab" ? "tab" : undefined}
      aria-selected={as === "tab" ? active : undefined}
      aria-pressed={as === "toggle" ? active : undefined}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-label-sm transition-colors ${
        active
          ? "bg-primary text-primary-foreground"
          : "border border-border bg-surface-2 text-muted hover:text-foreground"
      }`}
    >
      {urgent ? (
        <ZapIcon
          aria-hidden="true"
          className={`size-3.5 ${active ? "" : "text-warning"}`}
        />
      ) : null}
      <span>{label}</span>
      {count !== undefined ? (
        <span
          className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-semibold tabular-nums ${
            active
              ? "bg-primary-foreground/15 text-primary-foreground"
              : "bg-surface-3 text-foreground"
          }`}
        >
          {count}
        </span>
      ) : null}
    </button>
  );
}
