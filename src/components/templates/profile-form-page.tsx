import type { ReactNode } from "react";
import { BackLink } from "@/components/molecules/back-link";
import { PROSE_CONTAINER } from "@/lib/layout";

export interface ProfileFormPageProps {
  backLabel: string;
  /** Where « back » goes; the form is left with a history replace. */
  backHref: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

/**
 * The create/edit profile screen: a contextual header — back link, title,
 * purpose — under a hairline, then the form.
 */
export function ProfileFormPage({
  backLabel,
  backHref,
  title,
  subtitle,
  children,
}: ProfileFormPageProps) {
  return (
    <div className={PROSE_CONTAINER}>
      <BackLink href={backHref} replace>
        {backLabel}
      </BackLink>

      <header className="mt-6 border-b border-border pb-6 sm:mt-8">
        <h1 className="text-headline sm:text-display">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          {subtitle}
        </p>
      </header>

      <div className="mt-8">{children}</div>
    </div>
  );
}
