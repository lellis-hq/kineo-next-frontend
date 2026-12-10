import { afterAll, describe, expect, mock, test } from "bun:test";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ApplicationsData } from "@/lib/applications";
import * as applications from "@/lib/applications";

mock.module("next/navigation", () => ({
  useRouter: () => ({
    push: () => undefined,
    replace: () => undefined,
    refresh: () => undefined,
  }),
  usePathname: () => "/applications",
  useSearchParams: () => new URLSearchParams(),
}));

const data = {
  total: 1,
  applications: [],
  pagination: { page: 1, limit: 25, totalPages: 1 },
  counts: {
    total: 1,
    PENDING: 1,
    SHORTLISTED: 0,
    ACCEPTED: 0,
    REJECTED: 0,
    WITHDRAWN: 0,
  },
  bucketCounts: { PASSED_OVER: 0, POSTING_ENDED: 0, REFUSED: 0 },
  unseenOpenCount: 0,
  respondedCount: 0,
} as ApplicationsData;

const fetchApplicationsData = mock(async () => data);
mock.module("@/lib/applications", () => ({
  ...applications,
  fetchApplicationsData,
}));

const { ApplicationsContainer } = await import("./applications-container");

afterAll(() => mock.restore());

describe("ApplicationsContainer", () => {
  test("renders the server page without fetching it again", () => {
    fetchApplicationsData.mockClear();
    render(<ApplicationsContainer initialData={data} initialPageSize={25} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Mes candidatures" }),
    ).toBeDefined();
    expect(fetchApplicationsData).not.toHaveBeenCalled();
  });

  test("fetches the view a filter selects", async () => {
    fetchApplicationsData.mockClear();
    render(<ApplicationsContainer initialData={data} initialPageSize={25} />);

    const user = userEvent.setup();
    await user.click(screen.getByRole("tab", { name: /En attente/ }));

    await waitFor(() => expect(fetchApplicationsData).toHaveBeenCalled());
    expect(fetchApplicationsData).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, status: "PENDING" }),
    );
  });
});
