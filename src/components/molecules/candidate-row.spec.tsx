/// <reference lib="dom" />

import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import type { ReceivedApplication } from "@/lib/listings";
import { CandidateRow } from "./candidate-row";

const application = (
  overrides: Partial<ReceivedApplication> = {},
): ReceivedApplication => ({
  id: "app-1",
  status: "PENDING",
  decisionSource: null,
  submittedLabel: "Candidature hier",
  viewed: false,
  availableActions: ["SHORTLIST", "ACCEPT", "REJECT"],
  applicant: {
    displayName: "Dr Martin",
    specialty: "GENERALIST",
    profileType: "REPLACEMENT",
    verified: true,
    anonymized: false,
  },
  rejectionBucket: null,
  raw: {} as ReceivedApplication["raw"],
  ...overrides,
});

function renderRow(overrides: Partial<ReceivedApplication> = {}) {
  return render(
    <CandidateRow
      application={application(overrides)}
      onOpenDossier={() => undefined}
      onShortlist={() => undefined}
      onAccept={() => undefined}
      onReject={() => undefined}
      onReopen={() => undefined}
      onCancelPlacement={() => undefined}
      busy={false}
    />,
  );
}

describe("CandidateRow actions", () => {
  test("offers every pending command from the backend", () => {
    renderRow();

    expect(screen.queryByRole("button", { name: "Retenir" })).not.toBeNull();
    expect(screen.queryByRole("button", { name: "Accepter" })).not.toBeNull();
    expect(screen.queryByRole("button", { name: "Décliner" })).not.toBeNull();
  });

  test("swaps the shortlist for the reopen once retained", () => {
    renderRow({
      status: "SHORTLISTED",
      availableActions: ["ACCEPT", "REJECT", "REOPEN"],
    });

    expect(screen.queryByRole("button", { name: "Retenir" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Remettre en attente" }),
    ).not.toBeNull();
  });

  test("shows nothing more on a settled application the listing closed", () => {
    renderRow({ status: "REJECTED", availableActions: [] });

    expect(
      screen.queryByRole("button", { name: "Remettre en attente" }),
    ).toBeNull();
    expect(screen.queryByRole("button", { name: "Accepter" })).toBeNull();
  });
});
