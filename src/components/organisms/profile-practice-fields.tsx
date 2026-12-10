"use client";

import { useState } from "react";
import { CheckList } from "@/components/molecules/check-list";
import { FormGroup } from "@/components/molecules/form-group";
import { InlineAlert } from "@/components/molecules/inline-alert";
import {
  BIO_MAX_LENGTH,
  CLINICAL_ACT_LABELS,
  type ProfileFormValues,
} from "@/lib/profile";

/** The presentation, clinical practice, tooling and visibility of the profile form. */
export function ProfilePracticeFields({
  initialValues,
  error,
}: {
  initialValues: ProfileFormValues;
  error?: string;
}) {
  const [bioValue, setBioValue] = useState(initialValues.bio);

  return (
    <div className="flex min-w-0 flex-col gap-6 lg:col-span-8">
      <section
        aria-labelledby="bio-heading"
        id="section-presentation"
        className="flex scroll-mt-24 min-w-0 flex-col gap-4 rounded-xl border border-border bg-surface p-7"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="bio-heading" className="text-headline-md">
            Présentation
          </h2>
          <span className="font-mono text-xs text-muted tabular-nums">
            {bioValue.length}/{BIO_MAX_LENGTH}
          </span>
        </div>
        <label htmlFor="profile-bio" className="sr-only">
          Présentation professionnelle
        </label>
        <textarea
          id="profile-bio"
          name="bio"
          value={bioValue}
          onChange={(event) => setBioValue(event.target.value)}
          rows={4}
          maxLength={BIO_MAX_LENGTH}
          placeholder="Quelques mots sur votre pratique, votre expérience et vos attentes."
          className="field-input resize-none text-sm leading-relaxed"
        />
      </section>

      <section
        aria-labelledby="acts-heading"
        id="section-pratique"
        className="flex scroll-mt-24 min-w-0 flex-col gap-4 rounded-xl border border-border bg-surface p-7"
      >
        <h2 id="acts-heading" className="text-headline-md">
          Pratique clinique
        </h2>
        <CheckList
          name="clinicalActs"
          options={Object.entries(CLINICAL_ACT_LABELS).map(
            ([value, label]) => ({ value, label }),
          )}
          defaultValues={initialValues.clinicalActs}
        />
      </section>

      <section
        aria-labelledby="tools-heading"
        id="section-environnement"
        className="flex scroll-mt-24 min-w-0 flex-col gap-4 rounded-xl border border-border bg-surface p-7"
      >
        <h2 id="tools-heading" className="text-headline-md">
          Environnement technique
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
          <label className="flex min-w-0 flex-col gap-2">
            <span className="flex items-center justify-between gap-2">
              <span className="field-label">
                Logiciels de gestion maîtrisés
              </span>
              <span className="shrink-0 text-xs text-muted">
                Séparés par des virgules
              </span>
            </span>
            <input
              name="software"
              type="text"
              placeholder="Logosw, Julie, Veasy"
              defaultValue={initialValues.software}
              className="field-input"
            />
          </label>
          <label className="flex min-w-0 flex-col gap-2">
            <span className="flex items-center justify-between gap-2">
              <span className="field-label">Imagerie & empreinte optique</span>
              <span className="shrink-0 text-xs text-muted">
                Séparés par des virgules
              </span>
            </span>
            <input
              name="imagingEquipment"
              type="text"
              placeholder="3Shape Trios, CBCT 3D"
              defaultValue={initialValues.imagingEquipment}
              className="field-input"
            />
          </label>
        </div>
      </section>

      <div
        id="section-visibilite"
        className="scroll-mt-24 rounded-xl border border-border bg-surface p-7"
      >
        <FormGroup label="Visibilité">
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              name="isPublic"
              defaultChecked={initialValues.isPublic}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-primary"
            />
            <span className="text-foreground/85">
              Rendre mon profil visible dans l&rsquo;annuaire public
            </span>
          </label>
        </FormGroup>
      </div>

      {error && (
        // whitespace-pre-wrap: Zod field errors are joined with newlines.
        <InlineAlert as="p" tone="danger" className="whitespace-pre-wrap">
          {error}
        </InlineAlert>
      )}
    </div>
  );
}
