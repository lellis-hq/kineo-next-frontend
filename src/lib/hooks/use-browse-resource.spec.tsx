import { afterAll, describe, expect, mock, test } from "bun:test";
import { renderHook, waitFor } from "@testing-library/react";
import * as listings from "@/lib/listings";
import {
  type BrowseListingsData,
  EMPTY_BROWSE_FILTERS,
  toBrowseView,
} from "@/lib/listings";
import { mockNextNavigation } from "../../../test-mocks/next-navigation";

mockNextNavigation();

let fetchCalls = 0;
const fetched = {
  listings: [{ id: "fetched" }],
} as unknown as BrowseListingsData;
const fetchBrowseListings = mock(async () => {
  fetchCalls += 1;
  return fetched;
});

mock.module("@/lib/listings", () => ({ ...listings, fetchBrowseListings }));

const { useBrowseResource } = await import("./use-browse-resource");

afterAll(() => mock.restore());

const initialData = {
  listings: [{ id: "seed" }],
} as unknown as BrowseListingsData;
const defaultView = toBrowseView(EMPTY_BROWSE_FILTERS, 1, "recent");
const secondPage = toBrowseView(EMPTY_BROWSE_FILTERS, 2, "recent");

describe("useBrowseResource", () => {
  test("adopts the server rows on the default view", () => {
    fetchCalls = 0;
    const { result } = renderHook(() =>
      useBrowseResource(initialData, defaultView),
    );

    expect(result.current.data).toBe(initialData);
    expect(result.current.onScreenIds.has("seed")).toBe(true);
    expect(fetchCalls).toBe(0);
  });

  test("fetches a non-default view", async () => {
    fetchCalls = 0;
    const { result, rerender } = renderHook(
      ({ view }) => useBrowseResource(initialData, view),
      { initialProps: { view: defaultView } },
    );

    rerender({ view: secondPage });

    await waitFor(() => expect(fetchCalls).toBe(1));
    await waitFor(() =>
      expect(result.current.onScreenIds.has("fetched")).toBe(true),
    );
  });
});
