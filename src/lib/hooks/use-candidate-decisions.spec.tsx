import { afterAll, describe, expect, mock, test } from "bun:test";
import { act, renderHook, waitFor } from "@testing-library/react";
import { ApiError } from "@/lib/api-client";
import type { ReceivedApplication } from "@/lib/listings";
import * as listings from "@/lib/listings";

const candidate = (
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

const counts = {
  total: 1,
  PENDING: 1,
  SHORTLISTED: 0,
  ACCEPTED: 0,
  REJECTED: 0,
  WITHDRAWN: 0,
};

const fetchListingApplications = mock(async () => ({
  applications: [candidate()],
  page: 1,
  totalPages: 1,
  total: 1,
  counts,
}));
const shortlistReceivedApplication = mock(async () => undefined);
const acceptReceivedApplication = mock(async () => undefined);
const rejectReceivedApplication = mock(async () => undefined);
const reopenReceivedApplication = mock(async () => undefined);
const cancelPlacementReceivedApplication = mock(async () => undefined);

mock.module("@/lib/listings", () => ({
  ...listings,
  fetchListingApplications,
  shortlistReceivedApplication,
  acceptReceivedApplication,
  rejectReceivedApplication,
  reopenReceivedApplication,
  cancelPlacementReceivedApplication,
}));

const { useCandidateDecisions } = await import("./use-candidate-decisions");

afterAll(() => mock.restore());

describe("useCandidateDecisions", () => {
  test("loads the candidates and applies a decision optimistically", async () => {
    const onRefresh = mock(() => undefined);
    const { result } = renderHook(() =>
      useCandidateDecisions({ listingId: "listing-1", onRefresh }),
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.candidates).toHaveLength(1);

    await act(async () => {
      await result.current.shortlist(
        result.current.candidates[0] as ReceivedApplication,
      );
    });

    expect(shortlistReceivedApplication).toHaveBeenCalledTimes(1);
    expect(onRefresh).toHaveBeenCalled();
    // The quiet refetch reconciles the row after the optimistic move.
    await waitFor(() => expect(result.current.busyId).toBeNull());
  });

  test("rolls the row back when the write fails", async () => {
    rejectReceivedApplication.mockImplementationOnce(async () => {
      throw new ApiError(
        400,
        "/applications/app-1/reject",
        "Only pending or shortlisted applications can be rejected",
        undefined,
        "APPLICATION_NOT_REJECTABLE",
      );
    });
    const { result } = renderHook(() =>
      useCandidateDecisions({
        listingId: "listing-1",
        onRefresh: () => undefined,
      }),
    );

    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.reject(
        result.current.candidates[0] as ReceivedApplication,
      );
    });

    expect(result.current.actionError).toBeTruthy();
    expect(result.current.candidates[0]?.status).toBe("PENDING");
    expect(result.current.busyId).toBeNull();
  });
});
