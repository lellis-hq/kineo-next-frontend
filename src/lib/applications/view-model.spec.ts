import { describe, expect, it } from "bun:test";
import type { ApplicationEntry, ApplicationsData } from "./contracts";
import {
  hasSituation,
  matchRows,
  POSITIVE_PREVIEW_COUNT,
  SECTION_OF,
  sortRows,
  summarySentence,
} from "./view-model";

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

const entry = (overrides: Partial<ApplicationEntry>): ApplicationEntry => ({
  id: "a1",
  status: "PENDING",
  decisionSource: null,
  createdAt: "2025-01-01T00:00:00Z",
  submittedLabel: "Postulé hier",
  viewed: false,
  rejectionBucket: null,
  availableActions: [],
  updatedAt: "2025-01-01T00:00:00Z",
  listing: { id: "l1", title: "Remplacement" },
  ...overrides,
});

describe("SECTION_OF", () => {
  it("puts the positive answers together", () => {
    expect(SECTION_OF.SHORTLISTED).toBe("positive");
    expect(SECTION_OF.ACCEPTED).toBe("positive");
  });

  it("closes the rejections and the withdrawals", () => {
    expect(SECTION_OF.REJECTED).toBe("closed");
    expect(SECTION_OF.WITHDRAWN).toBe("closed");
  });
});

describe("summarySentence", () => {
  it("answers when nothing awaits", () => {
    expect(
      summarySentence({
        ...data,
        counts: { ...data.counts, ACCEPTED: 0, PENDING: 0, SHORTLISTED: 0 },
      }),
    ).toBe("Aucune candidature n'attend de retour.");
  });

  it("joins the two facts", () => {
    expect(summarySentence(data)).toBe(
      "2 réponses positives à traiter · 4 dossiers en attente de retour.",
    );
  });

  it("singles one fact out", () => {
    expect(
      summarySentence({
        ...data,
        counts: { ...data.counts, ACCEPTED: 1, SHORTLISTED: 0, PENDING: 1 },
      }),
    ).toBe("1 réponse positive à traiter · 1 dossier en attente de retour.");
  });
});

describe("sortRows", () => {
  it("keeps the server order for the recent sort", () => {
    const rows = [entry({ id: "a1" }), entry({ id: "a2" })];
    expect(sortRows(rows, "recent")).toEqual(rows);
  });

  it("orders by the mission's start with the open-ended last", () => {
    const rows = [
      entry({ id: "open", listing: { id: "l1", title: "T" } }),
      entry({
        id: "late",
        listing: { id: "l2", title: "T", startDate: "2025-06-01" },
      }),
      entry({
        id: "early",
        listing: { id: "l3", title: "T", startDate: "2025-03-01" },
      }),
    ];
    expect(sortRows(rows, "start").map((row) => row.id)).toEqual([
      "early",
      "late",
      "open",
    ]);
  });
});

describe("matchRows", () => {
  it("matches across title, practice and specialty, case-insensitively", () => {
    const rows = [
      entry({
        id: "hit",
        listing: {
          id: "l1",
          title: "Remplacement généraliste",
          practiceName: "Cabinet Laurier",
          practiceCity: "Nantes",
          specialty: "GENERALIST",
        },
      }),
      entry({ id: "miss", listing: { id: "l2", title: "Orthodontie" } }),
    ];
    expect(matchRows(rows, "laurier").map((row) => row.id)).toEqual(["hit"]);
    expect(matchRows(rows, "nantes").map((row) => row.id)).toEqual(["hit"]);
    expect(matchRows(rows, "médecine").map((row) => row.id)).toEqual(["hit"]);
    expect(matchRows(rows, "paris")).toEqual([]);
  });
});

describe("hasSituation", () => {
  it("asks for the sub-filters only when a situation holds rows", () => {
    expect(hasSituation(data)).toBe(true);
    expect(
      hasSituation({
        ...data,
        bucketCounts: { PASSED_OVER: 0, POSTING_ENDED: 0, REFUSED: 0 },
      }),
    ).toBe(false);
  });
});

describe("POSITIVE_PREVIEW_COUNT", () => {
  it("folds after two rows of two cards", () => {
    expect(POSITIVE_PREVIEW_COUNT).toBe(4);
  });
});
