import { ArrowLeftIcon, ArrowRightIcon } from "@/components/atoms/icons";

/** The offer list's compact pager: range readout and two round arrows. */
export function CompactPager({
  page,
  totalPages,
  total,
  pageSize,
  disabled,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  disabled: boolean;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  return (
    <div className="flex items-center justify-between px-1 text-muted">
      <span className="text-sm tabular-nums">
        {start} – {end} sur {total}
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Page précédente"
          disabled={page <= 1 || disabled}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex size-8 items-center justify-center rounded-full border border-border transition-colors hover:text-foreground disabled:opacity-40"
        >
          <ArrowLeftIcon className="size-4" />
        </button>
        <span className="px-1 text-sm tabular-nums">
          {page} / {totalPages}
        </span>
        <button
          type="button"
          aria-label="Page suivante"
          disabled={page >= totalPages || disabled}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex size-8 items-center justify-center rounded-full border border-border transition-colors hover:text-foreground disabled:opacity-40"
        >
          <ArrowRightIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}
