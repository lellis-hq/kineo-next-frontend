import { describe, expect, it } from "bun:test";
import { countForBucket, decisionSummary } from "./adapters";
import {
  APPLICATION_FILTERS,
  type ApplicationsData,
  type ApplicationsFilter,
} from "./contracts";

const data: ApplicationsData = {
  total: 10,
  applications: [],
  pagination: { page: 1, limit: 5, totalPages: 2 },
  counts: {
    total: 10,
    PENDING: 3,
    SHORTLISTED: 1,
    ACCEPTED: 2,
    REJECTED: 4,
    WITHDRAWN: 0,
  },
  bucketCounts: { PASSED_OVER: 1, POSTING_ENDED: 2, REFUSED: 1 },
  unseenOpenCount: 2,
  respondedCount: 6,
};

const byId = (id: ApplicationsFilter) =>
  APPLICATION_FILTERS.find((option) => option.id === id);

describe("countForBucket", () => {
  it("reads the rejected total for the « Refusées » chip", () => {
    const refused = byId("REFUSED");
    expect(refused).toBeDefined();
    if (!refused) return;
    expect(countForBucket(refused, data)).toBe(4);
  });

  it("reads each single-status bucket from its own key", () => {
    const pending = byId("PENDING");
    expect(pending).toBeDefined();
    if (!pending) return;
    expect(countForBucket(pending, data)).toBe(3);

    const accepted = byId("ACCEPTED");
    expect(accepted).toBeDefined();
    if (!accepted) return;
    expect(countForBucket(accepted, data)).toBe(2);

    const withdrawn = byId("WITHDRAWN");
    expect(withdrawn).toBeDefined();
    if (!withdrawn) return;
    expect(countForBucket(withdrawn, data)).toBe(0);
  });

  it("reads the grand total for « Toutes »", () => {
    const all = byId("ALL");
    expect(all).toBeDefined();
    if (!all) return;
    expect(countForBucket(all, data)).toBe(10);
  });
});

describe("decisionSummary", () => {
  const rejected = (overrides: {
    rejectionReason?: string;
    rejectionBucket?: "POSTING_ENDED" | "PASSED_OVER" | "REFUSED" | null;
  }) => ({
    status: "REJECTED" as const,
    decisionSource: "PRACTICE_REJECTED" as const,
    ...overrides,
  });

  it("names the posting's end without the platform's English reason", () => {
    const summary = decisionSummary(
      rejected({
        rejectionReason: "This listing is no longer online",
        rejectionBucket: "POSTING_ENDED",
      }),
    );

    expect(summary).toContain("L'annonce a été clôturée ou annulée");
    expect(summary).not.toContain("This listing");
    expect(summary).not.toContain("Le cabinet a refusé");
  });

  it("names the retained candidate for a passed-over one", () => {
    const summary = decisionSummary(
      rejected({
        rejectionReason: "Another candidate was selected for this listing",
        rejectionBucket: "PASSED_OVER",
      }),
    );

    expect(summary).toBe("Un autre candidat a été retenu pour cette annonce.");
  });

  it("keeps the practice's own words on a real refusal", () => {
    const summary = decisionSummary(
      rejected({
        rejectionReason: "Disponibilités non compatibles",
        rejectionBucket: "REFUSED",
      }),
    );

    expect(summary).toContain("Le cabinet a refusé votre candidature.");
    expect(summary).toContain("« Disponibilités non compatibles »");
  });

  it("keeps a legacy reason when the backend sent no bucket", () => {
    const summary = decisionSummary(
      rejected({ rejectionReason: "Pas la bonne période" }),
    );

    expect(summary).toContain("« Pas la bonne période »");
  });
});
