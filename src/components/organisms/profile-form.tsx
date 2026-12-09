"use client";

import Form from "next/form";
import { useState } from "react";
import { ProfileIdentityFields } from "@/components/organisms/profile-identity-fields";
import { ProfilePracticeFields } from "@/components/organisms/profile-practice-fields";
import {
  type ProfileFormData,
  type ProfileFormValues,
  validateProfileForm,
} from "@/lib/profile";

/**
 * Create/edit profile form, in the mockup's editorial cut: the identity,
 * contact and availability card on the left, the presentation, clinical
 * practice, tooling and visibility on the right. With `rppsLocked` (edit
 * mode), the verified RPPS number is read-only.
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
      bio: String(formData.get("bio") ?? "").trim(),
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
      <ProfileIdentityFields
        initialValues={initialValues}
        rppsLocked={rppsLocked}
      />
      <ProfilePracticeFields initialValues={initialValues} error={error} />
    </Form>
  );
}
