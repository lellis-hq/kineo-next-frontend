"use client";

import Form from "next/form";
import { useState } from "react";
import { Card } from "@/components/atoms/card";
import {
  CheckboxCardGroup,
  RadioCardGroup,
} from "@/components/molecules/choice-card-group";
import { CountedTextarea } from "@/components/molecules/counted-textarea";
import { FormGroup } from "@/components/molecules/form-group";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { PlaceAutocomplete } from "@/components/molecules/place-autocomplete";
import { Select } from "@/components/molecules/select";
import { SubmitButton } from "@/components/molecules/submit-button";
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

/** Create/edit profile form, with uncontrolled fields. */
export function ProfileForm({
  initialValues,
  submitLabel,
  pendingLabel,
  onSubmit,
}: {
  initialValues: ProfileFormValues;
  submitLabel: string;
  pendingLabel: string;
  /** Sends the payload to the API; returns an error message, or undefined on success. */
  onSubmit: (payload: ProfileFormData) => Promise<string | undefined>;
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
    <Form action={handleSubmit} className="flex flex-col">
      <Card className="flex flex-col gap-8 p-6 sm:p-8">
        <FormGroup label="Identité professionnelle">
          <div className="flex min-w-0 flex-col gap-3">
            <span className="field-label">Spécialité</span>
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
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
            <label className="flex min-w-0 flex-col gap-3">
              <span className="flex items-center justify-between gap-2">
                <span className="field-label">Numéro RPPS</span>
                <span className="shrink-0 text-xs text-muted">
                  {RPPS_DIGITS} chiffres
                </span>
              </span>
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
            </label>

            <label className="flex min-w-0 flex-col gap-3">
              <span className="flex items-center justify-between gap-2">
                <span className="field-label">Téléphone</span>
                <span className="shrink-0 text-xs text-muted">
                  Jamais public
                </span>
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

            <label className="flex min-w-0 flex-col gap-3">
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
            </label>
          </div>
        </FormGroup>

        <div className="h-px bg-border" aria-hidden="true" />

        <FormGroup label="Présentation">
          <CountedTextarea
            label="Présentation professionnelle"
            value={bioValue}
            onChange={setBioValue}
            maxLength={BIO_MAX_LENGTH}
            rows={4}
            placeholder="Quelques mots sur votre pratique, votre expérience et vos attentes."
          />
        </FormGroup>

        <div className="h-px bg-border" aria-hidden="true" />

        <FormGroup label="Disponibilité">
          <RadioCardGroup
            name="availabilityStatus"
            options={Object.entries(AVAILABILITY_STATUS_LABELS).map(
              ([value, label]) => ({ value, label }),
            )}
            defaultValue={initialValues.availabilityStatus}
          />

          <div className="grid gap-4 sm:grid-cols-3 sm:gap-6">
            <label className="flex min-w-0 flex-col gap-3">
              <span className="field-label">Disponible à partir du</span>
              <input
                name="availableFrom"
                type="date"
                defaultValue={initialValues.availableFrom}
                className="field-input"
              />
            </label>
            <label className="flex min-w-0 flex-col gap-3">
              <span className="flex items-center justify-between gap-2">
                <span className="field-label">Rayon de déplacement</span>
                <span className="shrink-0 text-xs text-muted">km</span>
              </span>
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
            <label className="flex min-w-0 flex-col gap-3">
              <span className="flex items-center justify-between gap-2">
                <span className="field-label">Rétrocession minimale</span>
                <span className="shrink-0 text-xs text-muted">%</span>
              </span>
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

        <div className="h-px bg-border" aria-hidden="true" />

        <FormGroup label="Actes et outils">
          <fieldset className="flex min-w-0 flex-col gap-3">
            <legend className="field-label">Actes cliniques maîtrisés</legend>
            <CheckboxCardGroup
              name="clinicalActs"
              options={Object.entries(CLINICAL_ACT_LABELS).map(
                ([value, label]) => ({ value, label }),
              )}
              defaultValues={initialValues.clinicalActs}
            />
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
            <label className="flex min-w-0 flex-col gap-3">
              <span className="flex items-center justify-between gap-2">
                <span className="field-label">Logiciels</span>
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
            <label className="flex min-w-0 flex-col gap-3">
              <span className="flex items-center justify-between gap-2">
                <span className="field-label">Imagerie</span>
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
        </FormGroup>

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

        <SubmitButton label={submitLabel} pendingLabel={pendingLabel} />
      </Card>
    </Form>
  );
}
