import { describe, expect, it } from "bun:test";
import {
  candidateFilterCounts,
  filterCandidates,
  isNewCandidate,
} from "./candidate-filters";
import type { ReceivedApplication } from "./contracts";

const candidate = (
  overrides: Partial<ReceivedApplication>,
): ReceivedApplication => ({
  id: "c1",
  status: "PENDING",
  decisionSource: null,
  submittedLabel: "hier",
  viewed: false,
  applicant: {
    displayName: "Dr Martin",
    specialty: "GENERALIST",
    profileType: "REPLACEMENT",
    verified: false,
    anonymized: false,
  },
  rejectionBucket: null,
  raw: {} as ReceivedApplication["raw"],
  availableActions: [],
  ...overrides,
});

const rows = [
  candidate({ id: "new1" }),
  candidate({ id: "seen", viewed: true }),
  candidate({ id: "short", status: "SHORTLISTED" }),
  candidate({ id: "accepted", status: "ACCEPTED" }),
];

describe("isNewCandidate", () => {
  it("flags only the pending unseen rows", () => {
    expect(isNewCandidate(candidate({}))).toBe(true);
    expect(isNewCandidate(candidate({ viewed: true }))).toBe(false);
    expect(isNewCandidate(candidate({ status: "SHORTLISTED" }))).toBe(false);
  });
});

describe("candidateFilterCounts", () => {
  it("counts each pill", () => {
    expect(candidateFilterCounts(rows)).toEqual({
      all: 4,
      new: 1,
      pending: 2,
      shortlisted: 1,
      accepted: 1,
      rejected: 0,
      withdrawn: 0,
    });
  });

  it("prefers the server totals for statuses, keeping new local", () => {
    const totals = {
      PENDING: 5,
      SHORTLISTED: 2,
      ACCEPTED: 4,
      REJECTED: 6,
      WITHDRAWN: 1,
      total: 18,
    };

    expect(candidateFilterCounts(rows, totals)).toEqual({
      all: 18,
      new: 1,
      pending: 5,
      shortlisted: 2,
      accepted: 4,
      rejected: 6,
      withdrawn: 1,
    });
  });
});

describe("filterCandidates", () => {
  it("keeps everything on the default filter", () => {
    expect(filterCandidates(rows, "all")).toEqual(rows);
  });

  it("narrows to the new and shortlisted rows", () => {
    expect(filterCandidates(rows, "new").map((c) => c.id)).toEqual(["new1"]);
    expect(filterCandidates(rows, "shortlisted").map((c) => c.id)).toEqual([
      "short",
    ]);
  });

  it("keeps every status reachable", () => {
    expect(filterCandidates(rows, "pending").map((c) => c.id)).toEqual([
      "new1",
      "seen",
    ]);
    expect(filterCandidates(rows, "accepted").map((c) => c.id)).toEqual([
      "accepted",
    ]);
    expect(filterCandidates(rows, "rejected")).toEqual([]);
  });
});
