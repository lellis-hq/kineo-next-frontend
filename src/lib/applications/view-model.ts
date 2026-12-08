/**
 * Pure view-model of `/applications` — grouping into sections, client-side
 * search and sort over the loaded page, and the header's summary sentence.
 * Free of React so the specs can run against it directly.
 */
import { SPECIALTY_LABELS } from "@/lib/profile";
import { countForSituation } from "./adapters";
import type { ApplicationEntry, ApplicationsData } from "./contracts";
import { REJECTION_SITUATIONS } from "./contracts";

/** Which section a loaded application belongs to, as the page groups them. */
export type Section = "positive" | "pending" | "closed";

export const SECTION_OF: Record<string, Section> = {
  SHORTLISTED: "positive",
  ACCEPTED: "positive",
  PENDING: "pending",
  REJECTED: "closed",
  WITHDRAWN: "closed",
};

export type ApplicationsSortKey = "recent" | "start";

export const APPLICATIONS_SORT_OPTIONS: {
  value: ApplicationsSortKey;
  label: string;
}[] = [
  { value: "recent", label: "Tri : Plus récentes" },
  { value: "start", label: "Tri : Début de mission" },
];

/** Two rows of two cards before the section asks to be unfolded. */
export const POSITIVE_PREVIEW_COUNT = 4;

/** The two facts of the header, as one sentence. */
export function summarySentence(data: ApplicationsData): string {
  const positives = data.counts.ACCEPTED;
  const awaiting = data.counts.PENDING + data.counts.SHORTLISTED;
  if (positives === 0 && awaiting === 0) {
    return "Aucune candidature n'attend de retour.";
  }
  const parts: string[] = [];
  if (positives > 0) {
    parts.push(
      `${positives} réponse${positives > 1 ? "s" : ""} positive${
        positives > 1 ? "s" : ""
      } à traiter`,
    );
  }
  if (awaiting > 0) {
    parts.push(
      `${awaiting} dossier${awaiting > 1 ? "s" : ""} en attente de retour`,
    );
  }
  return `${parts.join(" · ")}.`;
}

/** Newest first, or by the mission's start date with the open-ended last. */
export function sortRows(
  applications: ApplicationEntry[],
  sort: ApplicationsSortKey,
): ApplicationEntry[] {
  const rows = [...applications];
  if (sort === "start") {
    rows.sort((a, b) => {
      const aStart = a.listing.startDate ?? "9999";
      const bStart = b.listing.startDate ?? "9999";
      return aStart.localeCompare(bStart);
    });
  }
  return rows;
}

/** Case-insensitive match over the posting's own words. */
export function matchRows(
  applications: ApplicationEntry[],
  query: string,
): ApplicationEntry[] {
  const needle = query.trim().toLowerCase();
  return applications.filter((application) => {
    const { listing } = application;
    const haystack = [
      listing.title,
      listing.practiceName,
      listing.practiceCity,
      listing.specialty ? SPECIALTY_LABELS[listing.specialty] : "",
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
}

/**
 * Whether any situation has rows. « Toutes » is excluded: an erasure settles a
 * rejection without putting it in any of the three.
 */
export function hasSituation(data: ApplicationsData): boolean {
  return REJECTION_SITUATIONS.some(
    (option) => option.id !== "ALL" && countForSituation(option.id, data) > 0,
  );
}
