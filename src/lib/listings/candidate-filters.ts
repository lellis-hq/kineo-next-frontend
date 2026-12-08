/**
 * Pure candidate filtering for the inspector — the three pills (all, new,
 * shortlisted) and their counts. Free of React so the specs run against it.
 */
import type { ReceivedApplication } from "./contracts";

export const CANDIDATE_FILTERS = [
  { id: "all", label: "Tous" },
  { id: "new", label: "Nouveaux" },
  { id: "shortlisted", label: "Retenus" },
] as const;

export type CandidateFilter = (typeof CANDIDATE_FILTERS)[number]["id"];

/** A pending application the practice has not opened yet. */
export function isNewCandidate(candidate: ReceivedApplication): boolean {
  return candidate.status === "PENDING" && !candidate.viewed;
}

export function candidateFilterCounts(
  candidates: ReceivedApplication[],
): Record<CandidateFilter, number> {
  return {
    all: candidates.length,
    new: candidates.filter(isNewCandidate).length,
    shortlisted: candidates.filter(
      (candidate) => candidate.status === "SHORTLISTED",
    ).length,
  };
}

export function filterCandidates(
  candidates: ReceivedApplication[],
  filter: CandidateFilter,
): ReceivedApplication[] {
  if (filter === "new") return candidates.filter(isNewCandidate);
  if (filter === "shortlisted") {
    return candidates.filter((candidate) => candidate.status === "SHORTLISTED");
  }
  return candidates;
}
