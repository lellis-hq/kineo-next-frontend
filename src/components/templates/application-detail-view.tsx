import type { ReactNode } from "react";
import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  EyeIcon,
  FileTextIcon,
  LayersIcon,
  LockIcon,
  LockOpenIcon,
  MapPinIcon,
  PercentIcon,
} from "@/components/atoms/icons";
import { SectionTitle } from "@/components/atoms/section-title";
import { ApplicationJourney } from "@/components/molecules/application-journey";
import { ApplicationMessage } from "@/components/molecules/application-message";
import { ApplicationStatusBanner } from "@/components/molecules/application-status-banner";
import { ApplicationWithdraw } from "@/components/molecules/application-withdraw";
import { BackLink } from "@/components/molecules/back-link";
import { FactRow } from "@/components/molecules/fact-row";
import { SpecialtyIcon } from "@/components/molecules/specialty-icon";
import {
  type ApplicationEntry,
  applicationProgress,
  applicationStatus,
  WITHDRAWABLE_STATUSES,
} from "@/lib/applications";
import { formatDateTime, formatDurationDays } from "@/lib/format";
import { specialtyLabel } from "@/lib/listings";

/** One fact of the two recap cards: an icon, a label, the value, a hint. */
function FactCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <Card className="flex flex-col gap-2 p-5 shadow-[var(--shadow-card)] sm:p-6">
      <div className="flex items-center gap-2 text-muted">
        <span aria-hidden="true" className="[&>svg]:size-4">
          {icon}
        </span>
        <span className="text-label-sm">{label}</span>
      </div>
      <p className="text-headline-md text-foreground tabular-nums">{value}</p>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </Card>
  );
}

/**
 * One application as its sender follows it. The journey leads — a full-width
 * panel with the milestones and what happened — then the facts, the message
 * and the dossier on the left, the posting's recall filling the right. One
 * grid, uniform gutters: the blocks interlock into a rectangle.
 */
export function ApplicationDetailView({
  application,
  onSaveMessage,
  onWithdraw,
}: {
  application: ApplicationEntry;
  onSaveMessage: (message: string) => Promise<void>;
  onWithdraw: (reason: string) => Promise<void>;
}) {
  const { listing } = application;
  const status = applicationStatus(application);
  const canWithdraw = WITHDRAWABLE_STATUSES.has(application.status);
  const steps = applicationProgress(application);
  const doneCount = steps.filter((step) => step.state === "done").length;
  const stepLabel = `Étape ${Math.min(Math.max(doneCount, 1), steps.length)} sur ${steps.length}`;

  return (
    <div className="mx-auto w-full max-w-[88rem] px-4 py-6 sm:px-6 sm:py-10">
      <BackLink href="/applications">Mes candidatures</BackLink>

      <header className="mt-5 sm:mt-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
          <Badge tone={status.tone} size="md">
            {status.label}
          </Badge>
          {listing.practiceName && (
            <span className="flex items-center gap-2">
              <LayersIcon className="size-4 shrink-0" />
              {listing.practiceName}
            </span>
          )}
          {listing.practiceCity && (
            <span className="flex items-center gap-2">
              <MapPinIcon className="size-4 shrink-0" />
              {listing.practiceCity}
            </span>
          )}
          {listing.specialty && (
            <span className="flex items-center gap-2">
              <SpecialtyIcon
                specialty={listing.specialty}
                className="size-4 shrink-0"
              />
              {specialtyLabel(listing.specialty)}
            </span>
          )}
          <span className="flex items-center gap-2 text-faint">
            <ClockIcon className="size-4 shrink-0" />
            {application.submittedLabel}
          </span>
        </div>

        <h1 className="mt-3 max-w-3xl text-headline sm:text-display">
          {listing.title}
        </h1>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <section
          aria-label="Suivi de la candidature"
          className="rounded-card border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6 lg:col-span-12"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-headline-md">Suivi de votre candidature</h2>
            <span className="font-mono text-xs text-muted tabular-nums">
              {stepLabel}
            </span>
          </div>
          <div className="mt-5">
            <ApplicationJourney steps={steps} />
          </div>
          <div className="mt-5">
            <ApplicationStatusBanner application={application} />
          </div>
        </section>

        <div className="flex min-w-0 flex-col gap-6 lg:col-span-8">
          <div className="grid items-stretch gap-6 sm:grid-cols-2">
            <FactCard
              icon={<CalendarIcon />}
              label="Période du remplacement"
              value={listing.dateRange ?? "Non communiquée"}
              hint={
                listing.startDate && listing.endDate
                  ? formatDurationDays(listing.startDate, listing.endDate)
                  : undefined
              }
            />
            <FactCard
              icon={<PercentIcon />}
              label="Rémunération annoncée"
              value={listing.remuneration ?? "Non précisée"}
            />
          </div>

          <div className="grid flex-1 items-stretch gap-6 md:grid-cols-2">
            <Card className="flex flex-col px-5 py-5 shadow-[var(--shadow-card)] sm:px-6 sm:py-6">
              <ApplicationMessage
                message={application.message}
                canEdit={application.status === "PENDING"}
                onSaveMessage={onSaveMessage}
              />
              <footer className="mt-4 flex items-center gap-2 border-t border-border pt-3 text-muted">
                {application.status === "PENDING" ? (
                  <LockOpenIcon className="size-3.5 shrink-0" />
                ) : (
                  <LockIcon className="size-3.5 shrink-0" />
                )}
                <p className="text-xs">
                  {application.status === "PENDING"
                    ? "Modifiable tant que le cabinet n'a pas répondu."
                    : "Verrouillée : cette candidature ne peut plus être modifiée."}
                </p>
              </footer>
            </Card>

            <Card className="flex flex-col px-5 py-5 shadow-[var(--shadow-card)] sm:px-6 sm:py-6">
              <SectionTitle className="text-lg leading-tight">
                Votre dossier
              </SectionTitle>
              <dl className="mt-2 flex-1 divide-y divide-border">
                <FactRow mark={<FileTextIcon />} label="Référence">
                  <span className="font-mono text-xs break-all">
                    {application.id}
                  </span>
                </FactRow>
                <FactRow mark={<CalendarIcon />} label="Envoyée le">
                  {formatDateTime(application.createdAt)}
                </FactRow>
                <FactRow mark={<EyeIcon />} label="Consultée par le cabinet">
                  {application.viewedAt ? (
                    formatDateTime(application.viewedAt)
                  ) : (
                    <span className="font-normal text-muted">Pas encore</span>
                  )}
                </FactRow>
                <FactRow mark={<CheckIcon />} label="Réponse du cabinet">
                  {application.respondedAt ? (
                    formatDateTime(application.respondedAt)
                  ) : (
                    <span className="font-normal text-muted">En attente</span>
                  )}
                </FactRow>
                <FactRow mark={<ClockIcon />} label="Dernière mise à jour">
                  {formatDateTime(application.updatedAt)}
                </FactRow>
              </dl>
              <p className="mt-4 border-t border-border pt-3 text-xs text-muted">
                Horodatage des échanges avec le cabinet.
              </p>
            </Card>
          </div>

          {canWithdraw && <ApplicationWithdraw onWithdraw={onWithdraw} />}
        </div>

        <aside className="lg:col-span-4">
          <section className="flex h-full flex-col rounded-card border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
            <header className="border-b border-border pb-4">
              <p className="text-label-sm text-primary">L'annonce en rappel</p>
              <h2 className="mt-1 text-headline-md">
                {listing.practiceName ?? listing.title}
              </h2>
              <p className="mt-1 text-sm text-muted">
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

            <div className="mt-5 flex-1">
              <p className="text-label-sm text-faint">
                Extrait de la description
              </p>
              <p className="mt-2 line-clamp-6 text-sm leading-relaxed text-muted">
                {listing.description ??
                  "Le cabinet n'a pas fourni de description pour cette annonce."}
              </p>
            </div>

            <footer className="mt-5 border-t border-border pt-4">
              <Button
                href={`/listings/${listing.id}`}
                variant="primary"
                className="w-full"
              >
                Revoir l'annonce
              </Button>
              <p className="mt-2 text-center text-xs text-muted">
                La fiche complète, les photos et la pratique du cabinet.
              </p>
            </footer>
          </section>
        </aside>
      </div>
    </div>
  );
}
