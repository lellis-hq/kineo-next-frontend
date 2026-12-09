import { describe, expect, test } from "bun:test";
import type { ApplicationAction, ApplicationStatus } from "@/lib/types/api";
import { candidateActionFlags } from "./candidate-actions";

const flags = (status: ApplicationStatus, actions: ApplicationAction[]) =>
  candidateActionFlags({ status, availableActions: actions });

describe("candidateActionFlags", () => {
  test("opens the three pending commands on a pending row", () => {
    expect(flags("PENDING", ["SHORTLIST", "ACCEPT", "REJECT"])).toEqual({
      deciding: true,
      canShortlist: true,
      canAccept: true,
      canReject: true,
      canReopen: false,
      canCancelPlacement: false,
    });
  });

  test("swaps the shortlist for the reopen once retained", () => {
    const result = flags("SHORTLISTED", ["ACCEPT", "REJECT", "REOPEN"]);
    expect(result.canShortlist).toBe(false);
    expect(result.canAccept).toBe(true);
    expect(result.canReopen).toBe(true);
  });

  test("keeps a rejected row to the reopen", () => {
    expect(flags("REJECTED", ["REOPEN"])).toMatchObject({
      deciding: false,
      canReopen: true,
    });
  });

  test("offers the placement cancellation after an acceptance", () => {
    expect(flags("ACCEPTED", ["CANCEL_PLACEMENT"])).toMatchObject({
      deciding: false,
      canCancelPlacement: true,
    });
  });

  test("ignores a stale decision action while the row is settled", () => {
    expect(flags("REJECTED", ["REJECT"]).canReject).toBe(false);
  });

  test("survives a row without actions", () => {
    expect(
      candidateActionFlags({
        status: "PENDING",
        availableActions: undefined,
      } as never),
    ).toMatchObject({
      canShortlist: false,
      canAccept: false,
      canReopen: false,
    });
  });
});
