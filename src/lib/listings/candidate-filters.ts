/**
 * Pure candidate filtering for the inspector — the status pills and their
 * counts. `new` cuts across statuses (a pending row nobody opened yet); every
 * other pill keeps one status, so accepted or rejected candidates stay
 * reachable instead of only living in "Tous". Free of React so the specs run
 * against it.
 */
import type { ReceivedApplication } from "./contracts";

export const CANDIDATE_FILTERS = [
  { id: "all", label: "Tous" },
  { id: "new", label: "Nouveaux" },
  { id: "pending", label: "En attente" },
  { id: "shortlisted", label: "Retenus" },
  { id: "accepted", label: "Acceptés" },
  { id: "rejected", label: "Refusés" },
  { id: "withdrawn", label: "Retirés" },
] as const;

export type CandidateFilter = (typeof CANDIDATE_FILTERS)[number]["id"];

/** A pending application the practice has not opened yet. */
export function isNewCandidate(candidate: ReceivedApplication): boolean {
  return candidate.status === "PENDING" && !candidate.viewed;
}

/** The status each pill keeps, `all` and `new` aside. */
const FILTER_STATUS = {
  pending: "PENDING",
  shortlisted: "SHORTLISTED",
  accepted: "ACCEPTED",
  rejected: "REJECTED",
  withdrawn: "WITHDRAWN",
} satisfies Partial<Record<CandidateFilter, ReceivedApplication["status"]>>;

function matchesFilter(
  candidate: ReceivedApplication,
  filter: CandidateFilter,
): boolean {
  if (filter === "all") return true;
  if (filter === "new") return isNewCandidate(candidate);
  return candidate.status === FILTER_STATUS[filter];
}

export function candidateFilterCounts(
  candidates: ReceivedApplication[],
): Record<CandidateFilter, number> {
  const counts = { all: candidates.length } as Record<CandidateFilter, number>;
  for (const filter of CANDIDATE_FILTERS) {
    if (filter.id === "all") continue;
    counts[filter.id] = candidates.filter((candidate) =>
      matchesFilter(candidate, filter.id),
    ).length;
  }
  return counts;
}

export function filterCandidates(
  candidates: ReceivedApplication[],
  filter: CandidateFilter,
): ReceivedApplication[] {
  return candidates.filter((candidate) => matchesFilter(candidate, filter));
}
