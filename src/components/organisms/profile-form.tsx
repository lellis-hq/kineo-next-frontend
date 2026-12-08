"use client";

import Form from "next/form";
import { useState } from "react";
import { CheckList } from "@/components/molecules/check-list";
import { RadioCardGroup } from "@/components/molecules/choice-card-group";
import { FormGroup } from "@/components/molecules/form-group";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { PlaceAutocomplete } from "@/components/molecules/place-autocomplete";
import { Select } from "@/components/molecules/select";
import type { SelectedPlace } from "@/lib/geo/types";
import {
  AVAILABILITY_STATUS_LABELS,
  BIO_MAX_LENGTH,
  CLINICAL_ACT_LABELS,
  PHONE_MAX_LENGTH,
  PROFILE_TYPE_LABELS,
  type ProfileFormData,
  type ProfileFormValues,
  RPPS_DIGITS,
  RPPS_PATTERN_SOURCE,
  SPECIALTY_LABELS,
  validateProfileForm,
} from "@/lib/profile";

/**
 * Create/edit profile form, in the mockup's editorial cut: one Graphite card
 * for the identity, the contact details and the availability criteria; the
 * presentation, the clinical practice and the tooling unboxed beside them.
 * With `rppsLocked` (edit mode), the verified RPPS number is read-only.
 */
export function ProfileForm({
  initialValues,
  onSubmit,
  rppsLocked = false,
}: {
  initialValues: ProfileFormValues;
  /** Sends the payload to the API; returns an error message, or undefined on success. */
  onSubmit: (payload: ProfileFormData) => Promise<string | undefined>;
  rppsLocked?: boolean;
}) {
  const [error, setError] = useState("");
  const [cityValue, setCityValue] = useState(initialValues.city);
  const [place, setPlace] = useState<SelectedPlace | null>(null);
  const [bioValue, setBioValue] = useState(initialValues.bio);

  async function handleSubmit(formData: FormData) {
    setError("");

    const values: ProfileFormValues = {
      specialty: String(
        formData.get("specialty") ?? "",
      ) as ProfileFormValues["specialty"],
      profileType: String(
        formData.get("profileType") ?? "",
      ) as ProfileFormValues["profileType"],
      rppsNumber: String(formData.get("rppsNumber") ?? "").trim(),
      city: String(formData.get("city") ?? "").trim(),
      cityCodeInsee: String(formData.get("cityCodeInsee") ?? "").trim(),
      departmentCode: String(formData.get("departmentCode") ?? "").trim(),
      postalCode: String(formData.get("postalCode") ?? "").trim(),
      latitude: String(formData.get("latitude") ?? "").trim(),
      longitude: String(formData.get("longitude") ?? "").trim(),
      isPublic: formData.get("isPublic") === "on",
      phone: String(formData.get("phone") ?? "").trim(),
      bio: bioValue,
      availabilityStatus: String(
        formData.get("availabilityStatus") ?? "",
      ) as ProfileFormValues["availabilityStatus"],
      availableFrom: String(formData.get("availableFrom") ?? "").trim(),
      radiusKm: String(formData.get("radiusKm") ?? "").trim(),
      minRetrocession: String(formData.get("minRetrocession") ?? "").trim(),
      clinicalActs: formData.getAll(
        "clinicalActs",
      ) as ProfileFormValues["clinicalActs"],
      software: String(formData.get("software") ?? "").trim(),
      imagingEquipment: String(formData.get("imagingEquipment") ?? "").trim(),
    };

    const result = validateProfileForm(values);
    if (result.error || !result.payload) {
      setError(result.error ?? "Formulaire invalide.");
      return;
    }

    const apiError = await onSubmit(result.payload);
    if (apiError) {
      setError(apiError);
    }
  }

  return (
    <Form
      action={handleSubmit}
      id="profile-edit-form"
      className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
    >
      <div className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-6 sm:p-7 lg:col-span-4">
        <FormGroup label="Identité professionnelle">
          <div className="flex min-w-0 flex-col gap-3">
            <label htmlFor="specialty" className="field-label">
              Spécialité
            </label>
            <Select
              id="specialty"
              name="specialty"
              required
              defaultValue={initialValues.specialty}
            >
              <option value="" disabled>
                Sélectionner une spécialité
              </option>
              {Object.entries(SPECIALTY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex min-w-0 flex-col gap-3">
            <span className="field-label">Type de pratique</span>
            <RadioCardGroup
              name="profileType"
              columns={1}
              options={Object.entries(PROFILE_TYPE_LABELS).map(
                ([value, label]) => ({ value, label }),
              )}
              defaultValue={initialValues.profileType}
              required
            />
          </div>
        </FormGroup>

        <div className="h-px bg-border" aria-hidden="true" />

        <FormGroup label="Coordonnées">
          <label className="flex min-w-0 flex-col gap-2">
            <span className="flex items-center justify-between gap-2">
              <span className="field-label">Téléphone</span>
              <span className="shrink-0 text-xs text-muted">Jamais public</span>
            </span>
            <input
              name="phone"
              type="tel"
              maxLength={PHONE_MAX_LENGTH}
              placeholder="06 12 34 56 78"
              defaultValue={initialValues.phone}
              className="field-input"
            />
          </label>

          <div className="flex min-w-0 flex-col gap-2">
            <span className="flex items-center justify-between gap-2">
              <span className="field-label">Ville principale</span>
              <span className="shrink-0 text-xs text-muted">Optionnel</span>
            </span>
            <PlaceAutocomplete
              id="profile-city"
              label="Ville principale"
              placeholder="Ville ou département"
              value={initialValues.city}
              onCommit={(selected, text) => {
                setCityValue(text);
                setPlace(selected);
              }}
            />
            <input type="hidden" name="city" value={cityValue} />
            <input
              type="hidden"
              name="cityCodeInsee"
              value={place?.cityCodeInsee ?? ""}
            />
            <input
              type="hidden"
              name="departmentCode"
              value={place?.departmentCode ?? ""}
            />
            <input
              type="hidden"
              name="postalCode"
              value={place?.postalCode ?? ""}
            />
            <input
              type="hidden"
              name="latitude"
              value={place?.latitude ?? ""}
            />
            <input
              type="hidden"
              name="longitude"
              value={place?.longitude ?? ""}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <span className="field-label">Numéro RPPS</span>
            {rppsLocked ? (
              <>
                <span className="font-mono text-sm text-muted tabular-nums">
                  {initialValues.rppsNumber || "Non renseigné"}
                </span>
                <input
                  type="hidden"
                  name="rppsNumber"
                  value={initialValues.rppsNumber}
                />
              </>
            ) : (
              <input
                name="rppsNumber"
                type="text"
                inputMode="numeric"
                pattern={RPPS_PATTERN_SOURCE}
                maxLength={RPPS_DIGITS}
                placeholder="12345678901"
                defaultValue={initialValues.rppsNumber}
                className="field-input"
              />
            )}
          </div>
        </FormGroup>

        <div className="h-px bg-border" aria-hidden="true" />

        <FormGroup label="Disponibilités & critères">
          <div className="flex min-w-0 flex-col gap-3">
            <label htmlFor="availabilityStatus" className="field-label">
              Statut
            </label>
            <Select
              id="availabilityStatus"
              name="availabilityStatus"
              defaultValue={initialValues.availabilityStatus}
            >
              {Object.entries(AVAILABILITY_STATUS_LABELS).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ),
              )}
            </Select>
          </div>

          <label className="flex min-w-0 flex-col gap-2">
            <span className="field-label">À partir du</span>
            <input
              name="availableFrom"
              type="date"
              defaultValue={initialValues.availableFrom}
              className="field-input"
            />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex min-w-0 flex-col gap-2">
              <span className="field-label">Rayon (km)</span>
              <input
                name="radiusKm"
                type="number"
                min={5}
                max={150}
                step={5}
                placeholder="50"
                defaultValue={initialValues.radiusKm}
                className="field-input"
              />
            </label>
            <label className="flex min-w-0 flex-col gap-2">
              <span className="field-label">Rétrocession (%)</span>
              <input
                name="minRetrocession"
                type="number"
                min={0}
                max={100}
                step={5}
                placeholder="30"
                defaultValue={initialValues.minRetrocession}
                className="field-input"
              />
            </label>
          </div>
        </FormGroup>
      </div>

      <div className="flex min-w-0 flex-col gap-8 lg:col-span-8">
        <section
          aria-labelledby="bio-heading"
          className="flex min-w-0 flex-col gap-4"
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
            value={bioValue}
            onChange={(event) => setBioValue(event.target.value)}
            rows={4}
            maxLength={BIO_MAX_LENGTH}
            placeholder="Quelques mots sur votre pratique, votre expérience et vos attentes."
            className="field-input resize-none text-sm leading-relaxed"
          />
        </section>

        <div className="h-px bg-border" aria-hidden="true" />

        <section
          aria-labelledby="acts-heading"
          className="flex min-w-0 flex-col gap-2"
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

        <div className="h-px bg-border" aria-hidden="true" />

        <section
          aria-labelledby="tools-heading"
          className="flex min-w-0 flex-col gap-4"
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
                <span className="field-label">
                  Imagerie & empreinte optique
                </span>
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

        <div className="h-px bg-border" aria-hidden="true" />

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

        {error && (
          // whitespace-pre-wrap: Zod field errors are joined with newlines.
          <InlineAlert as="p" tone="danger" className="whitespace-pre-wrap">
            {error}
          </InlineAlert>
        )}
      </div>
    </Form>
  );
}
