"use client";

import { useMemo, useState } from "react";
import { errorMessage } from "@/lib/api-errors";
import {
  type CreateListingValues,
  createListing,
  type MyListing,
  type UpdateListingValues,
  updateListing,
} from "@/lib/listings";
import type { MyPractice } from "@/lib/practices";
import type { Specialty } from "@/lib/types/api";

export const DESCRIPTION_MAX = 2000;
export const TITLE_MAX = 150;

/** An ISO bound as the `type="date"` inputs read: `YYYY-MM-DD`. */
export function toDayInput(iso: string): string {
  return iso.slice(0, 10);
}

export function fromDayInput(day: string): string {
  return new Date(`${day}T12:00:00`).toISOString();
}

/** The create/edit form's state, validation and write. */
export function useListingForm({
  mode,
  practices,
  onSaved,
}: {
  mode: { kind: "create" } | { kind: "edit"; listing: MyListing };
  practices: MyPractice[];
  onSaved: (saved?: MyListing) => void;
}) {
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

  return {
    existing,
    practiceId,
    setPracticeId,
    title,
    setTitle,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    specialty,
    setSpecialty,
    urgent,
    setUrgent,
    capacity,
    setCapacity,
    description,
    setDescription,
    descriptionLeft,
    datesInvalid,
    noPractice,
    pending,
    error,
    submit,
  };
}

export type ListingFormState = ReturnType<typeof useListingForm>;
