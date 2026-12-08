/** One selectable card of a choice group — the checked state does the talk. */
const CARD_CLASS =
  "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control border border-border bg-surface-2 px-4 py-3 text-center text-sm text-muted hover:bg-surface-3 has-checked:border-primary has-checked:bg-primary/10 has-checked:font-medium has-checked:text-primary";

export interface ChoiceCardOption {
  value: string;
  label: string;
}

/** Single-choice cards, rendered as a radio group on a column grid. */
export function RadioCardGroup({
  name,
  options,
  defaultValue,
  required = false,
  columns = 3,
}: {
  name: string;
  options: ChoiceCardOption[];
  defaultValue?: string;
  /** Blocks submitting until one card is picked. */
  required?: boolean;
  /** How many cards per row from `sm` up. */
  columns?: 1 | 2 | 3;
}) {
  const columnClass =
    columns === 1
      ? "grid-cols-1"
      : columns === 2
        ? "sm:grid-cols-2"
        : "sm:grid-cols-3";
  return (
    <div className={`grid gap-2 sm:gap-3 ${columnClass}`}>
      {options.map((option) => (
        <label key={option.value} className={CARD_CLASS}>
          <input
            type="radio"
            name={name}
            value={option.value}
            defaultChecked={option.value === defaultValue}
            className="sr-only"
            required={required}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
