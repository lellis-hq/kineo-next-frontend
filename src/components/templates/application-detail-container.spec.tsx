import { afterAll, describe, expect, mock, test } from "bun:test";
import { render, screen, waitFor } from "@testing-library/react";
import type { ApplicationEntry } from "@/lib/applications";
import * as applications from "@/lib/applications";

const entry: ApplicationEntry = {
  id: "app-1",
  status: "PENDING",
  decisionSource: null,
  createdAt: "2026-08-20T08:00:00.000Z",
  submittedLabel: "Postulé hier",
  viewed: true,
  rejectionBucket: null,
  updatedAt: "2026-08-20T08:00:00.000Z",
  availableActions: ["WITHDRAW"],
  listing: {
    id: "listing-1",
    title: "Remplacement chirurgien-dentiste",
    practiceName: "Cabinet Saint-Germain",
    practiceCity: "Paris 6e",
    dateRange: "Du 6 au 24 avril 2026",
  },
};

const fetchApplicationDetail = mock(async () => entry);
const fetchApplicationEvents = mock(async () => []);
const withdrawApplication = mock(async () => null);
const cancelWithdrawal = mock(async () => null);
const updateApplicationMessage = mock(async () => null);

mock.module("@/lib/applications", () => ({
  ...applications,
  fetchApplicationDetail,
  fetchApplicationEvents,
  withdrawApplication,
  cancelWithdrawal,
  updateApplicationMessage,
}));

const { ApplicationDetailContainer } = await import(
  "./application-detail-container"
);

afterAll(() => mock.restore());

describe("ApplicationDetailContainer", () => {
  test("renders the dossier and loads its history", async () => {
    render(
      <ApplicationDetailContainer id="app-1" initialApplication={entry} />,
    );

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Remplacement chirurgien-dentiste",
      }),
    ).toBeDefined();
    expect(
      screen.getByRole("heading", { name: "Historique des changements" }),
    ).toBeDefined();

    await waitFor(() =>
      expect(fetchApplicationEvents).toHaveBeenCalledWith("app-1"),
    );
    // The detail is only re-read after a write, not on mount.
    expect(fetchApplicationDetail).not.toHaveBeenCalled();
  });
});
