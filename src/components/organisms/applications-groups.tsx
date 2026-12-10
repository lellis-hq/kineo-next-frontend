"use client";

import { useState } from "react";
import { ChevronDownIcon } from "@/components/atoms/icons";
import { ApplicationList } from "@/components/molecules/application-list";
import { ApplicationListRow } from "@/components/organisms/application-list-row";
import { PositiveApplicationCard } from "@/components/organisms/positive-application-card";
import {
  type ApplicationEntry,
  type ApplicationsData,
  POSITIVE_PREVIEW_COUNT,
  SECTION_OF,
} from "@/lib/applications";
import { cn } from "@/lib/cn";
import { rowEnterStyle } from "@/lib/row-enter";

/** The three dossier groups of the unfiltered applications page. */
export function ApplicationsGroups({
  rows,
  counts,
}: {
  rows: ApplicationEntry[];
  counts: ApplicationsData["counts"];
}) {
  const [archivesOpen, setArchivesOpen] = useState(false);
  const [allPositiveShown, setAllPositiveShown] = useState(false);

  const positive = rows.filter((row) => SECTION_OF[row.status] === "positive");
  const pending = rows.filter((row) => SECTION_OF[row.status] === "pending");
  const closed = rows.filter((row) => SECTION_OF[row.status] === "closed");
  const positiveCount = counts.ACCEPTED + counts.SHORTLISTED;
  const closedTotal = counts.REJECTED + counts.WITHDRAWN;

  return (
    <>
      {positive.length > 0 && (
        <section
          aria-labelledby="positive-heading"
          className="flex flex-col gap-3"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 id="positive-heading" className="text-headline-md">
              À confirmer
            </h2>
            <span className="text-xs text-primary">
              {positiveCount} réponse{positiveCount > 1 ? "s" : ""} positive
              {positiveCount > 1 ? "s" : ""}
            </span>
          </div>
          <div className="grid items-stretch gap-4 md:grid-cols-2">
            {(allPositiveShown
              ? positive
              : positive.slice(0, POSITIVE_PREVIEW_COUNT)
            ).map((application, index) => (
              <PositiveApplicationCard
                key={application.id}
                application={application}
                className="row-enter"
                style={rowEnterStyle(index)}
              />
            ))}
          </div>
          {positive.length > POSITIVE_PREVIEW_COUNT && (
            <button
              type="button"
              aria-expanded={allPositiveShown}
              onClick={() => setAllPositiveShown((open) => !open)}
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-surface-2 px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:text-foreground"
            >
              {allPositiveShown
                ? "Réduire"
                : `Voir les ${positive.length} réponses positives`}
            </button>
          )}
        </section>
      )}

      {pending.length > 0 && (
        <section
          aria-labelledby="pending-heading"
          className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 id="pending-heading" className="text-headline-md">
              En attente de réponse
            </h2>
            <span className="font-data text-xs text-muted tabular-nums">
              {counts.PENDING} dossier
              {counts.PENDING > 1 ? "s" : ""} actif
              {counts.PENDING > 1 ? "s" : ""}
            </span>
          </div>
          <ApplicationList>
            {pending.map((application) => (
              <ApplicationListRow
                key={application.id}
                application={application}
              />
            ))}
          </ApplicationList>
        </section>
      )}

      {closed.length > 0 && (
        <section
          aria-labelledby="closed-heading"
          className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 id="closed-heading" className="text-headline-md text-muted">
              Clôturées ({closedTotal})
            </h2>
            <button
              type="button"
              aria-expanded={archivesOpen}
              onClick={() => setArchivesOpen((open) => !open)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
            >
              {archivesOpen ? "Masquer les archives" : "Afficher les archives"}
              <ChevronDownIcon
                aria-hidden="true"
                className={`size-4 transition-transform duration-(--duration-state) ${archivesOpen ? "rotate-180" : ""}`}
              />
            </button>
          </div>
          <div className={cn("collapse-grid", archivesOpen && "collapse-open")}>
            <div className="collapse-body">
              <ApplicationList>
                {closed.map((application) => (
                  <ApplicationListRow
                    key={application.id}
                    application={application}
                    closed
                  />
                ))}
              </ApplicationList>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
