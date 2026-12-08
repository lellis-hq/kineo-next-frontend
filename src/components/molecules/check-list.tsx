export interface CheckListOption {
  value: string;
  label: string;
}

/**
 * Multi-choice as plain check rows — no boxes, the check does the talking.
 * Two columns on small screens and up, one row per act.
 */
export function CheckList({
  name,
  options,
  defaultValues = [],
}: {
  name: string;
  options: CheckListOption[];
  defaultValues?: string[];
}) {
  return (
    <div className="grid gap-x-8 sm:grid-cols-2">
      {options.map((option) => (
        <label
          key={option.value}
          className="flex cursor-pointer items-center gap-3 py-2 text-sm text-foreground"
        >
          <input
            type="checkbox"
            name={name}
            value={option.value}
            defaultChecked={defaultValues.includes(option.value)}
            className="h-4 w-4 shrink-0 cursor-pointer rounded accent-primary"
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
