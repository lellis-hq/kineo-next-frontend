import { afterAll, describe, expect, mock, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import * as files from "@/lib/files";
import type { ListingStatusCounts, MyListingsData } from "@/lib/listings";
import * as listings from "@/lib/listings";

mock.module("next/navigation", () => ({
  useRouter: () => ({
    push: () => undefined,
    replace: () => undefined,
    refresh: () => undefined,
  }),
  usePathname: () => "/listings/mine",
  useSearchParams: () => new URLSearchParams(),
}));

const counts: ListingStatusCounts = {
  total: 1,
  DRAFT: 0,
  OPEN: 1,
  FILLED: 0,
  CLOSED: 0,
  CANCELLED: 0,
};

const initialData: MyListingsData = {
  listings: [
    {
      id: "listing-1",
      title: "Remplacement chirurgien-dentiste",
      status: "OPEN",
      specialty: "DENTIST",
      startDate: "2026-11-02T00:00:00.000Z",
      endDate: "2026-11-16T00:00:00.000Z",
      urgent: false,
      applicationsCount: 0,
      createdAt: "2026-10-01T00:00:00.000Z",
    },
  ],
  page: 1,
  totalPages: 1,
  total: 1,
  counts,
  nextRecruitingListing: null,
};

mock.module("@/lib/listings", () => ({
  ...listings,
  fetchListingApplications: async () => ({
    applications: [],
    page: 1,
    totalPages: 0,
    total: 0,
    counts: {
      total: 0,
      PENDING: 0,
      SHORTLISTED: 0,
      ACCEPTED: 0,
      REJECTED: 0,
      WITHDRAWN: 0,
    },
  }),
}));

mock.module("@/lib/files", () => ({
  ...files,
  fetchListingImages: async () => [],
}));

const { MyListingsContainer } = await import("./my-listings-container");

afterAll(() => mock.restore());

describe("MyListingsContainer", () => {
  test("renders the server page and selects its first posting", async () => {
    render(
      <MyListingsContainer initialData={initialData} initialPageSize={25} />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Mes annonces" }),
    ).toBeDefined();
    expect(
      screen.getByRole("button", { name: /Remplacement chirurgien-dentiste/ }),
    ).toBeDefined();

    // Flushes the child hooks' first reads inside act.
    await act(async () => {});
  });
});
