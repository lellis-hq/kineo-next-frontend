import { describe, expect, test } from "bun:test";
import type { ApplicationEvent } from "./contracts";
import { applicationEventLabel } from "./history";

const event = (overrides: Partial<ApplicationEvent>): ApplicationEvent => ({
  id: "event-1",
  fromStatus: null,
  toStatus: "PENDING",
  actor: "CANDIDATE",
  reason: null,
  createdAt: "2026-08-20T08:00:00.000Z",
  ...overrides,
});

describe("applicationEventLabel", () => {
  test("names each status", () => {
    expect(applicationEventLabel(event({}))).toBe("Candidature reçue");
    expect(applicationEventLabel(event({ toStatus: "SHORTLISTED" }))).toBe(
      "Présélectionnée",
    );
    expect(applicationEventLabel(event({ toStatus: "ACCEPTED" }))).toBe(
      "Acceptée",
    );
    expect(applicationEventLabel(event({ toStatus: "REJECTED" }))).toBe(
      "Refusée",
    );
    expect(applicationEventLabel(event({ toStatus: "WITHDRAWN" }))).toBe(
      "Retirée",
    );
  });

  test("distinguishes a reopen from the first submission", () => {
    expect(
      applicationEventLabel(
        event({ fromStatus: "REJECTED", toStatus: "PENDING" }),
      ),
    ).toBe("Remise en attente");
    expect(
      applicationEventLabel(
        event({ fromStatus: "SHORTLISTED", toStatus: "PENDING" }),
      ),
    ).toBe("Remise en attente");
    expect(
      applicationEventLabel(
        event({ fromStatus: "ACCEPTED", toStatus: "PENDING" }),
      ),
    ).toBe("Remise en attente");
    expect(applicationEventLabel(event({ fromStatus: null }))).toBe(
      "Candidature reçue",
    );
  });
});
