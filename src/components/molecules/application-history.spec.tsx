/// <reference lib="dom" />

import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import type { ApplicationEvent } from "@/lib/applications";
import { ApplicationHistory } from "./application-history";

const event = (
  overrides: Partial<ApplicationEvent> = {},
): ApplicationEvent => ({
  id: "event-1",
  fromStatus: null,
  toStatus: "PENDING",
  actor: "CANDIDATE",
  reason: null,
  createdAt: "2026-08-20T08:00:00.000Z",
  ...overrides,
});

describe("ApplicationHistory", () => {
  test("names each event and shows its reason", () => {
    render(
      <ApplicationHistory
        events={[
          event(),
          event({
            id: "event-2",
            fromStatus: "PENDING",
            toStatus: "REJECTED",
            actor: "PRACTICE",
            reason: "Disponibilités non compatibles",
          }),
          event({
            id: "event-3",
            fromStatus: "REJECTED",
            toStatus: "PENDING",
            actor: "PRACTICE",
          }),
        ]}
        loading={false}
        error={null}
      />,
    );

    expect(screen.getByText("Candidature reçue")).toBeDefined();
    expect(screen.getByText("Refusée")).toBeDefined();
    expect(screen.getByText("Remise en attente")).toBeDefined();
    expect(
      screen.getByText("« Disponibilités non compatibles »"),
    ).toBeDefined();
  });

  test("reports loading and errors without a list", () => {
    const { rerender } = render(
      <ApplicationHistory events={[]} loading error={null} />,
    );
    expect(screen.getByText("Chargement de l'historique…")).toBeDefined();

    rerender(
      <ApplicationHistory
        events={[]}
        loading={false}
        error="Session expirée"
      />,
    );
    expect(screen.getByText("Session expirée")).toBeDefined();
  });
});

describe("ApplicationHistory reasons", () => {
  test("hides the platform's internal reason", () => {
    render(
      <ApplicationHistory
        events={[
          event({
            actor: "PLATFORM",
            fromStatus: "PENDING",
            toStatus: "REJECTED",
            reason: "This listing is no longer online",
          }),
        ]}
        loading={false}
        error={null}
      />,
    );

    expect(screen.queryByText(/This listing/)).toBeNull();
    expect(screen.getByText("Refusée")).toBeDefined();
  });
});
