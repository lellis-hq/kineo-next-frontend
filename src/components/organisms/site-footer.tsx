import Link from "next/link";
import { KineoLogo } from "@/components/atoms/kineo-logo";
import { cn } from "@/lib/cn";
import { SITE_SHELL } from "@/lib/layout";
import { footerContent } from "@/lib/marketing";

/**
 * Static: Next.js prerenders this footer, and a runtime `new Date()` would
 * block the build. Bump it each January.
 */
const COPYRIGHT_YEAR = 2026;

function BetaBadge() {
  return (
    <span className="rounded-full bg-primary/15 px-2 py-0.5 text-2xs font-medium tracking-wide text-primary">
      Bêta
    </span>
  );
}

/** `title` on placeholder (`#`) links, so they read as pending, not broken. */
function FooterLink({ href, label }: { href: string; label: string }) {
  const pending = href === "#" ? "Bientôt disponible" : undefined;

  return (
    <Link
      href={href}
      title={pending}
      className="text-control leading-tight whitespace-nowrap text-muted transition-colors hover:text-primary"
    >
      {label}
    </Link>
  );
}

function FooterLinkGroup({
  title,
  links,
}: {
  title: string;
  links: Array<{ label: string; href: string }>;
}) {
  return (
    <nav aria-label={title} className="min-w-40">
      <h3 className="text-label-sm text-faint">{title}</h3>

      <ul className="mt-3 flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={`${title}-${link.label}`}>
            <FooterLink href={link.href} label={link.label} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * The site footer, in the templates' own language: a brand statement, the
 * link columns, then the wordmark set huge and quiet — the same Space
 * Grotesk the hero opens with — over a hairline legal row. `bg-background`
 * rather than `bg-surface`, so it doesn't merge with the call-to-action band
 * above it.
 */
export function SiteFooter() {
  return (
    <footer className="overflow-hidden border-t border-border bg-background">
      <div className={cn(SITE_SHELL, "pt-12 pb-6 sm:pt-16")}>
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <div className="min-w-0 max-w-sm">
            <div className="flex items-center gap-2.5">
              <Link
                href="/"
                aria-label="Kineo — Accueil"
                className="inline-flex rounded-control"
              >
                <KineoLogo />
              </Link>
              <BetaBadge />
            </div>

            <p className="mt-5 text-headline-md text-balance">
              {footerContent.tagline}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:gap-12 lg:shrink-0">
            <FooterLinkGroup
              title="Produit"
              links={footerContent.productLinks}
            />
            <FooterLinkGroup
              title="Légal & Contact"
              links={footerContent.legalLinks}
            />
          </div>
        </div>

        <p
          aria-hidden="true"
          className="mt-14 -mb-2 text-center font-display text-[clamp(4rem,13vw,13rem)] leading-[0.85] font-semibold tracking-tight text-foreground/[0.05] select-none sm:mt-16"
        >
          Kineo
        </p>

        <div className="mt-8 border-t border-border pt-4">
          <p className="text-2xs text-faint">
            © {COPYRIGHT_YEAR} Kineo. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}
