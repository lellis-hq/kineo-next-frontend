/** One selectable card of a choice group — the checked state does the talk. */
const CARD_CLASS =
  "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control border border-border bg-surface-2 px-4 py-3 text-center text-sm text-muted hover:bg-surface-3 has-checked:border-primary has-checked:bg-primary/10 has-checked:font-medium has-checked:text-primary";

export interface ChoiceCardOption {
  value: string;
  label: string;
}

/** Single-choice cards, rendered as a radio group on a three-column grid. */
export function RadioCardGroup({
  name,
  options,
  defaultValue,
  required = false,
}: {
  name: string;
  options: ChoiceCardOption[];
  defaultValue?: string;
  /** Blocks submitting until one card is picked. */
  required?: boolean;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-3 sm:gap-3">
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

/** Multi-choice cards with a visible checkbox, on a four-column grid. */
export function CheckboxCardGroup({
  name,
  options,
  defaultValues = [],
}: {
  name: string;
  options: ChoiceCardOption[];
  defaultValues?: string[];
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {options.map((option) => (
        <label
          key={option.value}
          className="flex cursor-pointer items-center gap-2 rounded-control border border-border bg-surface-2 px-3 py-2.5 text-sm text-muted hover:bg-surface-3 has-checked:border-primary has-checked:bg-primary/10 has-checked:font-medium has-checked:text-primary"
        >
          <input
            type="checkbox"
            name={name}
            value={option.value}
            defaultChecked={defaultValues.includes(option.value)}
            className="h-4 w-4 shrink-0 cursor-pointer accent-primary"
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
