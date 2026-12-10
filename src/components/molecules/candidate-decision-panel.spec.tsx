import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReceivedApplication } from "@/lib/listings";
import { CandidateDecisionPanel } from "./candidate-decision-panel";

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

function renderPanel({
  overrides = {},
  handlers = {},
}: {
  overrides?: Partial<ReceivedApplication>;
  handlers?: {
    onShortlist?: () => void;
    onAccept?: () => void;
    onReject?: (reason?: string) => void;
    onReopen?: () => void;
    onCancelPlacement?: () => void;
  };
} = {}) {
  return render(
    <CandidateDecisionPanel
      application={application(overrides)}
      busy={false}
      onShortlist={handlers.onShortlist ?? (() => undefined)}
      onAccept={handlers.onAccept ?? (() => undefined)}
      onReject={handlers.onReject ?? (() => undefined)}
      onReopen={handlers.onReopen ?? (() => undefined)}
      onCancelPlacement={handlers.onCancelPlacement ?? (() => undefined)}
    />,
  );
}

describe("CandidateDecisionPanel", () => {
  test("renders every action the backend offers", () => {
    renderPanel();

    expect(screen.queryByRole("button", { name: "Retenir" })).not.toBeNull();
    expect(screen.queryByRole("button", { name: "Accepter" })).not.toBeNull();
    expect(screen.queryByRole("button", { name: "Décliner" })).not.toBeNull();
  });

  test("confirms an acceptance before writing", async () => {
    let accepted = 0;
    renderPanel({ handlers: { onAccept: () => (accepted += 1) } });

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Accepter" }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeDefined();
    expect(accepted).toBe(0);

    await user.click(
      screen.getByRole("button", { name: "Accepter le candidat" }),
    );
    expect(accepted).toBe(1);
  });

  test("sends the rejection reason when one is written", async () => {
    const reasons: Array<string | undefined> = [];
    renderPanel({ handlers: { onReject: (reason) => reasons.push(reason) } });

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Décliner" }));
    await user.type(
      screen.getByLabelText("Motif du refus"),
      "  Disponibilités non compatibles  ",
    );
    await user.click(
      screen.getByRole("button", { name: "Confirmer le refus" }),
    );

    expect(reasons).toEqual(["Disponibilités non compatibles"]);
  });

  test("offers the reopen on a retained candidate", () => {
    renderPanel({
      overrides: {
        status: "SHORTLISTED",
        availableActions: ["ACCEPT", "REJECT", "REOPEN"],
      },
    });

    expect(screen.queryByRole("button", { name: "Retenir" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Remettre en attente" }),
    ).not.toBeNull();
  });

  test("explains when a closed listing leaves no action", () => {
    renderPanel({ overrides: { availableActions: [] } });

    expect(
      screen.getByText(
        "Cette annonce n'est plus ouverte : aucune action possible.",
      ),
    ).toBeDefined();
  });
});
