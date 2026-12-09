/**
 * Pure candidate filtering for the inspector — the status pills and their
 * counts. `new` cuts across statuses (a pending row nobody opened yet); every
 * other pill keeps one status, so accepted or rejected candidates stay
 * reachable instead of only living in "Tous". Free of React so the specs run
 * against it.
 */
import type {
  ReceivedApplication,
  ReceivedApplicationCounts,
} from "./contracts";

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

/** The status a pill counts, `all` and `new` aside (they cut across). */
function statusForFilter(
  filter: CandidateFilter,
): ReceivedApplication["status"] | undefined {
  if (filter === "all" || filter === "new") return undefined;
  return FILTER_STATUS[filter];
}

/**
 * One row per pill. When the server totals are known they win for the status
 * pills: the inspector only loads a page of candidates, so counting the rows
 * would report the page. `new` stays local, since unread is not a status.
 */
export function candidateFilterCounts(
  candidates: ReceivedApplication[],
  totals?: ReceivedApplicationCounts,
): Record<CandidateFilter, number> {
  const counts = Object.fromEntries(
    CANDIDATE_FILTERS.map((filter) => [filter.id, 0]),
  ) as Record<CandidateFilter, number>;

  for (const candidate of candidates) {
    for (const filter of CANDIDATE_FILTERS) {
      if (matchesFilter(candidate, filter.id)) counts[filter.id] += 1;
    }
  }

  if (totals) {
    counts.all = totals.total;
    for (const filter of CANDIDATE_FILTERS) {
      const status = statusForFilter(filter.id);
      if (status) counts[filter.id] = totals[status];
    }
  }

  return counts;
}

export function filterCandidates(
  candidates: ReceivedApplication[],
  filter: CandidateFilter,
): ReceivedApplication[] {
  return candidates.filter((candidate) => matchesFilter(candidate, filter));
}
