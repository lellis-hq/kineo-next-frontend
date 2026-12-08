import { describe, expect, it } from "bun:test";
import type { MyListing } from "./contracts";
import { searchListings, sortPilotageListings } from "./pilotage";

const listing = (overrides: Partial<MyListing>): MyListing => ({
  id: "l1",
  title: "Remplacement généraliste",
  status: "OPEN",
  specialty: "GENERALIST",
  startDate: "2025-06-01T00:00:00Z",
  endDate: "2025-06-10T00:00:00Z",
  urgent: false,
  applicationsCount: 0,
  createdAt: "2025-05-01T00:00:00Z",
  ...overrides,
});

describe("searchListings", () => {
  it("keeps everything when the query is blank", () => {
    const rows = [listing({}), listing({ title: "Orthodontie" })];
    expect(searchListings(rows, "  ")).toBe(rows);
  });

  it("matches the title case-insensitively", () => {
    const rows = [listing({ title: "Remplacement généraliste" })];
    expect(searchListings(rows, "GÉNÉRALISTE")).toEqual(rows);
    expect(searchListings(rows, "orthodontie")).toEqual([]);
  });
});

describe("sortPilotageListings", () => {
  it("keeps the server order for the recent sort", () => {
    const rows = [listing({ id: "a" }), listing({ id: "b" })];
    expect(sortPilotageListings(rows, "recent")).toEqual(rows);
  });

  it("floats the urgent postings for the urgent sort", () => {
    const rows = [
      listing({ id: "calm" }),
      listing({ id: "urgent", urgent: true }),
    ];
    expect(sortPilotageListings(rows, "urgent").map((l) => l.id)).toEqual([
      "urgent",
      "calm",
    ]);
  });

  it("orders by start date for the start sort", () => {
    const rows = [
      listing({ id: "late", startDate: "2025-08-01T00:00:00Z" }),
      listing({ id: "early", startDate: "2025-03-01T00:00:00Z" }),
    ];
    expect(sortPilotageListings(rows, "start").map((l) => l.id)).toEqual([
      "early",
      "late",
    ]);
  });
});
