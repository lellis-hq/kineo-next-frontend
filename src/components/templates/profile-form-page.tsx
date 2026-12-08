import type { ReactNode } from "react";
import { BackLink } from "@/components/molecules/back-link";

export interface ProfileFormPageProps {
  backLabel: string;
  /** Where « back » goes; the form is left with a history replace. */
  backHref: string;
  title: string;
  subtitle: string;
  /** Header actions — the cancel/submit pair, aligned with the title. */
  actions?: ReactNode;
  children: ReactNode;
}

/** Wider than the prose shell: the form runs on a two-column editorial grid. */
const FORM_CONTAINER = "mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14";

/**
 * The create/edit profile screen: a contextual header — back link, title,
 * purpose, actions — under a hairline, then the form.
 */
export function ProfileFormPage({
  backLabel,
  backHref,
  title,
  subtitle,
  actions,
  children,
}: ProfileFormPageProps) {
  return (
    <div className={FORM_CONTAINER}>
      <BackLink href={backHref} replace>
        {backLabel}
      </BackLink>

      <header className="mt-6 border-b border-border pb-6 sm:mt-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-headline sm:text-display">{title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
              {subtitle}
            </p>
          </div>
          {actions && (
            <div className="flex shrink-0 items-center gap-3">{actions}</div>
          )}
        </div>
      </header>

      <div className="mt-8">{children}</div>
    </div>
  );
}
