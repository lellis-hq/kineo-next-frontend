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

/** One link row: its quiet title, then the links on the same line. */
function FooterLinkRow({
  title,
  links,
}: {
  title: string;
  links: Array<{ label: string; href: string }>;
}) {
  return (
    <nav
      aria-label={title}
      className="flex flex-wrap items-center gap-x-4 gap-y-1"
    >
      <h3 className="text-label-sm text-faint">{title}</h3>
      {links.map((link) => (
        <FooterLink
          key={`${title}-${link.label}`}
          href={link.href}
          label={link.label}
        />
      ))}
    </nav>
  );
}

/**
 * A one-band footer: brand and tagline on the left, both link rows on the
 * right, the legal line under a hairline. `bg-background` rather than
 * `bg-surface`, so it doesn't merge with the call-to-action band above it.
 */
export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className={cn(SITE_SHELL, "py-5")}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              href="/"
              aria-label="Kineo — Accueil"
              className="inline-flex shrink-0 rounded-control"
            >
              <KineoLogo />
            </Link>
            <BetaBadge />
            <span className="hidden min-w-0 truncate text-sm text-muted md:inline">
              {footerContent.tagline}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
            <FooterLinkRow title="Produit" links={footerContent.productLinks} />
            <FooterLinkRow
              title="Légal & Contact"
              links={footerContent.legalLinks}
            />
          </div>
        </div>

        <div className="mt-4 border-t border-border pt-3">
          <p className="text-2xs text-faint">
            © {COPYRIGHT_YEAR} Kineo. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}
