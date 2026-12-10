"use client";

import { useState } from "react";
import { RadioCardGroup } from "@/components/molecules/choice-card-group";
import { FormGroup } from "@/components/molecules/form-group";
import { PlaceAutocomplete } from "@/components/molecules/place-autocomplete";
import { Select } from "@/components/molecules/select";
import type { SelectedPlace } from "@/lib/geo/types";
import {
  AVAILABILITY_STATUS_LABELS,
  PHONE_MAX_LENGTH,
  PROFILE_TYPE_LABELS,
  type ProfileFormValues,
  RPPS_DIGITS,
  RPPS_PATTERN_SOURCE,
  SPECIALTY_LABELS,
} from "@/lib/profile";

/** The identity, contact and availability card of the profile form. */
export function ProfileIdentityFields({
  initialValues,
  rppsLocked,
}: {
  initialValues: ProfileFormValues;
  rppsLocked: boolean;
}) {
  const [cityValue, setCityValue] = useState(initialValues.city);
  const [place, setPlace] = useState<SelectedPlace | null>(null);

  return (
    <div
      id="section-identite"
      className="flex scroll-mt-24 flex-col gap-6 rounded-xl border border-border bg-surface p-6 sm:p-7"
    >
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
          <input type="hidden" name="latitude" value={place?.latitude ?? ""} />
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
  );
}
