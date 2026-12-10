import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { ApplicationHistory } from "@/components/molecules/application-history";
import { ApplicationJourney } from "@/components/molecules/application-journey";
import { ApplicationMessage } from "@/components/molecules/application-message";
import { ApplicationStatusBanner } from "@/components/molecules/application-status-banner";
import { ApplicationWithdraw } from "@/components/molecules/application-withdraw";
import { BackLink } from "@/components/molecules/back-link";
import {
  type ApplicationEntry,
  type ApplicationEvent,
  applicationProgress,
  applicationStatus,
} from "@/lib/applications";
import { formatDateTime, formatDurationDays } from "@/lib/format";
import { SITE_SHELL } from "@/lib/layout";
import { specialtyLabel } from "@/lib/listings";

/** One unboxed fact of the two-column band: an uppercase label, the value. */
function Fact({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="text-xs uppercase tracking-wider text-muted">
        {label}
      </span>
      <p className="text-headline-md text-foreground tabular-nums">{value}</p>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

/** One row of the traceability list: a muted label, the value on the right. */
function TraceRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="min-w-0 text-right text-sm text-foreground tabular-nums">
        {children}
      </dd>
    </div>
  );
}

/**
 * One application as its sender follows it, in the editorial cut: only the
 * tracking panel and the posting's recall stay boxed — the facts, the message,
 * the traceability and the withdrawal sit unboxed on the page, separated by
 * hairlines.
 */
export function ApplicationDetailView({
  application,
  events,
  eventsLoading,
  eventsError,
  onSaveMessage,
  onWithdraw,
  onCancelWithdrawal,
}: {
  application: ApplicationEntry;
  events: ApplicationEvent[];
  eventsLoading: boolean;
  eventsError: string | null;
  onSaveMessage: (message: string) => Promise<void>;
  onWithdraw: (reason: string) => Promise<void>;
  onCancelWithdrawal: () => Promise<void>;
}) {
  const { listing } = application;
  const status = applicationStatus(application);
  const canWithdraw = application.availableActions.includes("WITHDRAW");
  const canCancelWithdrawal =
    application.availableActions?.includes("CANCEL_WITHDRAWAL") ?? false;
  const steps = applicationProgress(application);
  const doneCount = steps.filter((step) => step.state === "done").length;
  const stepLabel = `Étape ${Math.min(Math.max(doneCount, 1), steps.length)} sur ${steps.length}`;

  return (
    <div className={`${SITE_SHELL} py-12 sm:py-16`}>
      <BackLink href="/applications">Mes candidatures</BackLink>

      <header className="mt-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Badge tone={status.tone} size="md">
            {status.label}
          </Badge>
          <p className="text-sm text-muted tabular-nums">
            {[
              listing.practiceName,
              listing.practiceCity,
              application.submittedLabel,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>

        <h1 className="mt-4 max-w-3xl text-display-sm sm:text-display">
          {listing.title}
        </h1>
      </header>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-10 lg:col-span-8">
          <section
            aria-label="Suivi de la candidature"
            className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-title-lg">Suivi de votre candidature</h2>
              <span className="font-mono text-xs text-muted tabular-nums">
                {stepLabel}
              </span>
            </div>
            <ApplicationJourney steps={steps} />
            <ApplicationStatusBanner application={application} />
          </section>
          <section
            aria-label="Les faits à retenir"
            className="grid gap-4 sm:grid-cols-2"
          >
            <div className="rounded-xl bg-surface-2 p-6">
              <Fact
                label="Période du remplacement"
                value={listing.dateRange ?? "Non communiquée"}
                hint={
                  listing.startDate && listing.endDate
                    ? formatDurationDays(listing.startDate, listing.endDate)
                    : undefined
                }
              />
            </div>
            <div className="rounded-xl bg-surface-2 p-6">
              <Fact
                label="Rémunération annoncée"
                value={listing.remuneration ?? "Non précisée"}
              />
            </div>
          </section>

          <ApplicationMessage
            message={application.message}
            canEdit={application.status === "PENDING"}
            onSaveMessage={onSaveMessage}
          />

          <section
            aria-labelledby="dossier-heading"
            className="flex flex-col gap-6"
          >
            <header className="flex items-baseline justify-between gap-3">
              <h2 id="dossier-heading" className="text-headline-md">
                Traçabilité du dossier
              </h2>
              <span className="font-mono text-xs text-primary break-all">
                {application.id}
              </span>
            </header>

            <dl className="divide-y divide-border rounded-xl bg-surface-2 px-4">
              <TraceRow label="Envoyée le">
                {formatDateTime(application.createdAt)}
              </TraceRow>
              <TraceRow label="Consultée par le cabinet">
                {application.viewedAt ? (
                  formatDateTime(application.viewedAt)
                ) : (
                  <span className="font-normal text-muted">Pas encore</span>
                )}
              </TraceRow>
              <TraceRow label="Réponse du cabinet">
                {application.respondedAt ? (
                  formatDateTime(application.respondedAt)
                ) : (
                  <span className="font-normal text-muted">En attente</span>
                )}
              </TraceRow>
              <TraceRow label="Dernière mise à jour">
                {formatDateTime(application.updatedAt)}
              </TraceRow>
            </dl>

            <div className="flex flex-col gap-4">
              <h3 className="text-title-md">Historique des changements</h3>
              <ApplicationHistory
                events={events}
                loading={eventsLoading}
                error={eventsError}
              />
            </div>
          </section>

          {canWithdraw && <ApplicationWithdraw onWithdraw={onWithdraw} />}

          {canCancelWithdrawal && (
            <section className="flex flex-col items-start gap-3 border-t border-border pt-6">
              <p className="text-sm text-muted">
                Vous avez retiré cette candidature. Vous pouvez revenir en
                arrière tant que l'annonce est ouverte.
              </p>
              <Button
                variant="secondary"
                onClick={() => void onCancelWithdrawal()}
              >
                Annuler mon retrait
              </Button>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-8 lg:col-span-4">
          <section className="flex h-fit flex-col gap-6 rounded-xl border border-border bg-surface p-6">
            <div className="flex flex-col gap-5">
              <header className="flex flex-col gap-1 pb-1">
                <p className="text-xs text-primary">L'annonce en rappel</p>
                <h2 className="text-title-lg text-balance">
                  {listing.practiceName ?? listing.title}
                </h2>
                <p className="text-xs text-muted">
                  {[
                    listing.practiceCity,
                    listing.specialty
                      ? specialtyLabel(listing.specialty)
                      : undefined,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "Détails sur la fiche complète"}
                </p>
              </header>

              <p className="text-sm leading-relaxed text-muted line-clamp-6">
                {listing.description ??
                  "Le cabinet n'a pas fourni de description pour cette annonce."}
              </p>
            </div>

            <footer className="pt-1">
              <Button
                href={`/listings/${listing.id}`}
                variant="primary"
                className="w-full"
              >
                Revoir l'annonce
              </Button>
            </footer>
          </section>
        </aside>
      </div>
    </div>
  );
}
