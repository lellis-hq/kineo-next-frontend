"use client";

import { InlineAlert } from "@/components/molecules/inline-alert";
import { plural } from "@/lib/format";
import type { ListingFormState } from "@/lib/hooks/use-listing-form";
import { DESCRIPTION_MAX, TITLE_MAX } from "@/lib/hooks/use-listing-form";
import type { MyListing } from "@/lib/listings";
import type { MyPractice } from "@/lib/practices";
import { SPECIALTY_LABELS } from "@/lib/profile";
import type { Specialty } from "@/lib/types/api";

const SPECIALTY_OPTIONS = Object.entries(SPECIALTY_LABELS).map(
  ([value, label]) => ({ value, label }),
);

/** The listing form's own fields, wired to the state `useListingForm` owns. */
export function ListingFormFields({
  mode,
  practices,
  form,
}: {
  mode: { kind: "create" } | { kind: "edit"; listing: MyListing };
  practices: MyPractice[];
  form: ListingFormState;
}) {
  return (
    <>
      {mode.kind === "create" && (
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-foreground">Cabinet</span>
          <select
            value={form.practiceId}
            onChange={(event) => form.setPracticeId(event.target.value)}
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
          value={form.title}
          onChange={(event) => form.setTitle(event.target.value)}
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
            value={form.startDate}
            onChange={(event) => form.setStartDate(event.target.value)}
            className="field-input"
            required
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-foreground">Fin</span>
          <input
            type="date"
            value={form.endDate}
            onChange={(event) => form.setEndDate(event.target.value)}
            className="field-input"
            required
            aria-invalid={form.datesInvalid || undefined}
          />
        </label>
      </div>
      {form.datesInvalid && (
        <InlineAlert as="p" tone="danger">
          La fin doit être après le début.
        </InlineAlert>
      )}

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-foreground">Spécialité</span>
        <select
          value={form.specialty}
          onChange={(event) =>
            form.setSpecialty(event.target.value as Specialty)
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
            value={form.capacity}
            onChange={(event) => form.setCapacity(event.target.value)}
            placeholder="Nombre de postes"
            className="field-input"
          />
        </label>
        <label className="flex items-center gap-2.5 self-end pb-2.5">
          <input
            type="checkbox"
            checked={form.urgent}
            onChange={(event) => form.setUrgent(event.target.checked)}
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
          value={form.description}
          onChange={(event) =>
            form.setDescription(event.target.value.slice(0, DESCRIPTION_MAX))
          }
          rows={4}
          placeholder="Déroulé du remplacement, matériel, secrétariat…"
          className="field-input resize-y"
        />
        <span className="text-right font-data text-xs text-faint tabular-nums">
          {form.descriptionLeft} caractère{plural(form.descriptionLeft)} restant
          {plural(form.descriptionLeft)}
        </span>
      </label>
    </>
  );
}
