"use client";

import { useMemo, useState } from "react";
import { Drawer } from "@/components/molecules/drawer";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { PendingButton } from "@/components/molecules/pending-button";
import { errorMessage } from "@/lib/api-errors";
import { plural } from "@/lib/format";
import {
  type CreateListingValues,
  createListing,
  type MyListing,
  type UpdateListingValues,
  updateListing,
} from "@/lib/listings";
import type { MyPractice } from "@/lib/practices";
import { SPECIALTY_LABELS } from "@/lib/profile";
import type { Specialty } from "@/lib/types/api";

const DESCRIPTION_MAX = 2000;
const TITLE_MAX = 150;

const SPECIALTY_OPTIONS = Object.entries(SPECIALTY_LABELS).map(
  ([value, label]) => ({ value, label }),
);

/** An ISO bound as the `type="date"` inputs read: `YYYY-MM-DD`. */
function toDayInput(iso: string): string {
  return iso.slice(0, 10);
}

function fromDayInput(day: string): string {
  return new Date(`${day}T12:00:00`).toISOString();
}

export interface ListingFormDrawerProps {
  /** `create` starts a draft; `edit` rewrites an existing posting. */
  mode: { kind: "create" } | { kind: "edit"; listing: MyListing };
  practices: MyPractice[];
  onClose: () => void;
  /** The created listing, on create — the caller selects and refreshes. */
  onSaved: (saved?: MyListing) => void;
}

/**
 * The one form behind both « Nouvelle annonce » and « Éditer »: the posting's
 * eight own fields, as a drawer above the pilotage. The practice is chosen on
 * create only — it is part of what a listing is, not of what can change.
 */
export function ListingFormDrawer({
  mode,
  practices,
  onClose,
  onSaved,
}: ListingFormDrawerProps) {
  const existing = mode.kind === "edit" ? mode.listing : null;

  const [practiceId, setPracticeId] = useState(practices[0]?.id ?? "");
  const [title, setTitle] = useState(existing?.title ?? "");
  const [startDate, setStartDate] = useState(
    existing ? toDayInput(existing.startDate) : "",
  );
  const [endDate, setEndDate] = useState(
    existing ? toDayInput(existing.endDate) : "",
  );
  const [specialty, setSpecialty] = useState<Specialty>(
    existing?.specialty ?? "GENERALIST",
  );
  const [urgent, setUrgent] = useState(existing?.urgent ?? false);
  const [capacity, setCapacity] = useState(
    existing?.maxApplications ? String(existing.maxApplications) : "",
  );
  const [description, setDescription] = useState(existing?.description ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const descriptionLeft = DESCRIPTION_MAX - description.length;
  const datesInvalid = useMemo(
    () =>
      startDate !== "" &&
      endDate !== "" &&
      new Date(startDate) >= new Date(endDate),
    [startDate, endDate],
  );
  const noPractice = mode.kind === "create" && practices.length === 0;

  const submit = async () => {
    if (!title.trim() || !startDate || !endDate || datesInvalid) return;
    setPending(true);
    setError(null);
    try {
      if (mode.kind === "create") {
        const values: CreateListingValues = {
          practiceId,
          title: title.trim(),
          startDate: fromDayInput(startDate),
          endDate: fromDayInput(endDate),
          specialty,
          urgent,
          description: description.trim() || undefined,
          maxApplications: capacity ? Number(capacity) : undefined,
        };
        const created = await createListing(values);
        onSaved(created);
      } else {
        const values: UpdateListingValues = {
          title: title.trim(),
          startDate: fromDayInput(startDate),
          endDate: fromDayInput(endDate),
          specialty,
          urgent,
          description: description.trim() || undefined,
          maxApplications: capacity ? Number(capacity) : undefined,
        };
        await updateListing(mode.listing.id, values);
        onSaved();
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <Drawer
      label={existing ? "Modifier l'annonce" : "Nouvelle annonce"}
      onClose={onClose}
      closeDisabled={pending}
      className="gap-5"
    >
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-headline-md">
            {existing ? "Modifier l'annonce" : "Nouvelle annonce"}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {existing
              ? "Les changements sont visibles aussitôt enregistrés."
              : "L'annonce est créée en brouillon — publiez-la quand elle est prête."}
          </p>
        </div>
      </header>

      {noPractice ? (
        <div className="flex flex-col gap-4">
          <InlineAlert as="p" tone="warning">
            Vous n'avez pas encore de cabinet rattaché à votre profil.
          </InlineAlert>
          <p className="text-sm text-muted">
            Créez votre cabinet depuis votre profil pour pouvoir publier une
            annonce de remplacement.
          </p>
        </div>
      ) : (
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          {mode.kind === "create" && (
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-foreground">
                Cabinet
              </span>
              <select
                value={practiceId}
                onChange={(event) => setPracticeId(event.target.value)}
                className="field-input field-select"
                required
              >
                {practices.map((practice) => (
                  <option key={practice.id} value={practice.id}>
                    {practice.name} · {practice.city}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-foreground">Titre</span>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={TITLE_MAX}
              placeholder="Remplacement omnipratique — Printemps"
              className="field-input"
              required
            />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-foreground">Début</span>
              <input
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="field-input"
                required
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-foreground">Fin</span>
              <input
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="field-input"
                required
                aria-invalid={datesInvalid || undefined}
              />
            </label>
          </div>
          {datesInvalid && (
            <InlineAlert as="p" tone="danger">
              La fin doit être après le début.
            </InlineAlert>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-foreground">
              Spécialité
            </span>
            <select
              value={specialty}
              onChange={(event) =>
                setSpecialty(event.target.value as Specialty)
              }
              className="field-input field-select"
            >
              {SPECIALTY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-foreground">
                Capacité (optionnel)
              </span>
              <input
                type="number"
                min={1}
                max={100}
                value={capacity}
                onChange={(event) => setCapacity(event.target.value)}
                placeholder="Nombre de postes"
                className="field-input"
              />
            </label>
            <label className="flex items-center gap-2.5 self-end pb-2.5">
              <input
                type="checkbox"
                checked={urgent}
                onChange={(event) => setUrgent(event.target.checked)}
                className="size-4 accent-primary"
              />
              <span className="text-sm font-medium text-foreground">
                Remplacement urgent
              </span>
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-foreground">
              Description (optionnel)
            </span>
            <textarea
              value={description}
              onChange={(event) =>
                setDescription(event.target.value.slice(0, DESCRIPTION_MAX))
              }
              rows={4}
              placeholder="Déroulé du remplacement, matériel, secrétariat…"
              className="field-input resize-y"
            />
            <span className="text-right font-data text-xs text-faint tabular-nums">
              {descriptionLeft} caractère{plural(descriptionLeft)} restant
              {plural(descriptionLeft)}
            </span>
          </label>

          {error && (
            <InlineAlert as="p" tone="danger">
              {error}
            </InlineAlert>
          )}

          <footer className="flex items-center justify-end gap-3 border-t border-border pt-5">
            <PendingButton
              variant="outline"
              pending={false}
              idleLabel="Annuler"
              onClick={onClose}
              type="button"
            />
            <PendingButton
              variant="primary"
              pending={pending}
              idleLabel={existing ? "Enregistrer" : "Créer le brouillon"}
              pendingLabel="Enregistrement…"
              type="submit"
            />
          </footer>
        </form>
      )}
    </Drawer>
  );
}
