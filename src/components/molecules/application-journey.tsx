import type { ReactNode } from "react";
import { CheckIcon, ClockIcon, EyeIcon } from "@/components/atoms/icons";
import type { ProgressStep, ProgressTone } from "@/lib/applications";
import { cn } from "@/lib/cn";

/** A done step's solid disc, in its outcome's colour. */
const DONE_CIRCLE: Record<ProgressTone, string> = {
  journey: "bg-primary text-primary-foreground",
  neutral: "bg-muted text-background",
  success: "bg-success text-success-foreground",
  danger: "bg-danger text-danger-foreground",
  warning: "bg-muted text-background",
  info: "bg-muted text-background",
};

/** The waiting step's ring, in the accent it will end in. */
const CURRENT_CIRCLE: Record<ProgressTone, string> = {
  journey: "border-2 border-primary text-primary ring-4 ring-primary/20",
  neutral: "border-2 border-muted text-muted ring-4 ring-muted/20",
  success: "border-2 border-success text-success ring-4 ring-success/20",
  danger: "border-2 border-danger text-danger ring-4 ring-danger/20",
  warning: "border-2 border-muted text-muted ring-4 ring-muted/20",
  info: "border-2 border-info text-info ring-4 ring-info/20",
};

const DONE_LABEL: Record<ProgressTone, string> = {
  journey: "text-foreground",
  neutral: "text-foreground",
  success: "text-success",
  danger: "text-danger",
  warning: "text-foreground",
  info: "text-foreground",
};

const STATE_WORDS: Record<ProgressStep["state"], string> = {
  done: "fait",
  current: "en cours",
  pending: "à venir",
  skipped: "sans objet",
};

/** The glyph inside a disc: the milestone when reached, the wait otherwise. */
function Glyph({ step }: { step: ProgressStep }): ReactNode {
  if (step.state === "done") {
    if (step.id === "viewed") return <EyeIcon className="size-3.5" />;
    return <CheckIcon className="size-3.5" />;
  }
  return <ClockIcon className="size-3.5" />;
}

function Circle({ step }: { step: ProgressStep }) {
  const className =
    step.state === "done"
      ? DONE_CIRCLE[step.tone]
      : step.state === "current"
        ? CURRENT_CIRCLE[step.tone]
        : step.state === "pending"
          ? "border border-border-strong bg-background text-muted"
          : "border border-border bg-surface-2 text-faint";
  return (
    <span
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full",
        className,
      )}
    >
      <Glyph step={step} />
    </span>
  );
}

/**
 * The journey as three milestones — sent, viewed, decided — drawn as discs on
 * a line, one per column, each with its label and date. The panel-sized
 * counterpart of `ProgressTrack`: same data, same accents, room to breathe.
 */
export function ApplicationJourney({
  steps,
}: {
  steps: readonly ProgressStep[];
}) {
  return (
    <ol
      aria-label="Progression de la candidature"
      className="grid gap-6 md:grid-cols-3"
    >
      {steps.map((step, index) => {
        const next = steps[index + 1];
        const nextReached = next?.state === "done" || next?.state === "current";
        return (
          <li
            key={step.id}
            aria-current={step.state === "current" ? "step" : undefined}
            className="flex min-w-0 flex-col gap-2"
          >
            <div className="flex items-center gap-3">
              <Circle step={step} />
              {next && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "hidden h-0.5 flex-1 rounded-full md:block",
                    nextReached
                      ? "bg-primary/45"
                      : "border-t border-dashed border-border-strong",
                  )}
                />
              )}
            </div>
            <div className="flex min-w-0 flex-col">
              <span
                className={cn(
                  "truncate text-sm font-medium",
                  step.state === "done"
                    ? DONE_LABEL[step.tone]
                    : step.state === "current"
                      ? "text-foreground"
                      : step.state === "pending"
                        ? "text-muted"
                        : "text-faint",
                )}
              >
                {step.label}
                <span className="sr-only"> ({STATE_WORDS[step.state]})</span>
              </span>
              <span className="text-xs text-muted tabular-nums">
                {step.date ??
                  (step.state === "pending" ? "En attente" : "\u00a0")}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
