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
  MapPinIcon,
} from "@/components/atoms/icons";
import { SectionTitle } from "@/components/atoms/section-title";
import { ApplicationMessage } from "@/components/molecules/application-message";
import { ApplicationStatusBanner } from "@/components/molecules/application-status-banner";
import { ApplicationWithdraw } from "@/components/molecules/application-withdraw";
import { BackLink } from "@/components/molecules/back-link";
import { FactRow } from "@/components/molecules/fact-row";
import { ProgressTrack } from "@/components/molecules/progress-track";
import { SpecialtyIcon } from "@/components/molecules/specialty-icon";
import {
  type ApplicationEntry,
  applicationProgress,
  applicationStatus,
  WITHDRAWABLE_STATUSES,
} from "@/lib/applications";
import { formatDateTime } from "@/lib/format";
import { specialtyLabel } from "@/lib/listings";

/** A section's quiet heading, above its content. */
function SectionLabel({ children }: { children: ReactNode }) {
  return <h2 className="text-label-lg text-faint">{children}</h2>;
}

/** One scannable fact of the hairline facts band. */
function FactCell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="bg-surface px-5 py-4">
      <p className="text-label-sm text-faint">{label}</p>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

/**
 * One application as its sender follows it: the journey up top — the track
 * and what happened, in one featured card — then the facts to re-read at a
 * glance, the message and the withdrawal in the main flow, and the posting's
 * recap beside them. Same reading order as the posting page.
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

      <section
        aria-label="Suivi de la candidature"
        className="mt-6 rounded-card border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6"
      >
        <h2 className="text-headline-md">Suivi</h2>
        <div className="mt-5">
          <ProgressTrack steps={applicationProgress(application)} />
        </div>
        <div className="mt-5 border-t border-border pt-5">
          <ApplicationStatusBanner application={application} />
        </div>
      </section>

      <div className="mt-6 grid gap-px overflow-hidden rounded-card border border-border bg-border sm:grid-cols-2">
        <FactCell label="Période">
          <p className="font-mono text-sm text-foreground">
            {listing.dateRange ?? "Non communiquée"}
          </p>
        </FactCell>
        <FactCell label="Rémunération">
          <p className="text-sm font-medium text-foreground">
            {listing.remuneration ?? "Non précisée"}
          </p>
        </FactCell>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_22rem]">
        <Card className="flex flex-col px-5 py-5 shadow-[var(--shadow-card)] sm:px-6 sm:py-6 lg:row-start-1">
          <ApplicationMessage
            message={application.message}
            canEdit={application.status === "PENDING"}
            onSaveMessage={onSaveMessage}
          />
        </Card>

        <Card className="flex flex-col px-5 py-5 shadow-[var(--shadow-card)] sm:px-6 sm:py-6 lg:row-start-2 xl:col-start-2 xl:row-start-1">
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
          </dl>
        </Card>

        {canWithdraw && (
          <ApplicationWithdraw
            className="lg:row-start-3 xl:col-span-2 xl:row-start-2"
            onWithdraw={onWithdraw}
          />
        )}

        <aside
          className={
            canWithdraw
              ? "lg:col-start-2 lg:row-span-3 lg:row-start-1 xl:col-start-3 xl:row-span-2 xl:row-start-1"
              : "lg:col-start-2 lg:row-span-2 lg:row-start-1 xl:col-start-3 xl:row-start-1"
          }
        >
          <section className="flex h-full flex-col rounded-card border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
            <SectionLabel>L'annonce</SectionLabel>
            <dl className="mt-4 divide-y divide-border">
              {listing.practiceName && (
                <FactRow mark={<LayersIcon />} label="Cabinet">
                  {listing.practiceName}
                </FactRow>
              )}
              {listing.practiceCity && (
                <FactRow mark={<MapPinIcon />} label="Lieu">
                  {listing.practiceCity}
                </FactRow>
              )}
              {listing.specialty && (
                <FactRow
                  mark={<SpecialtyIcon specialty={listing.specialty} />}
                  label="Spécialité"
                >
                  {specialtyLabel(listing.specialty)}
                </FactRow>
              )}
            </dl>
            {listing.description && (
              <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted">
                {listing.description}
              </p>
            )}
            <div className="mt-auto pt-5">
              <Button
                href={`/listings/${listing.id}`}
                variant="outline"
                className="w-full"
              >
                Revoir l'annonce
              </Button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
