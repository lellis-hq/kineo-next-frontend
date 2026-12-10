import { afterAll, describe, expect, mock, test } from "bun:test";
import { act, renderHook, waitFor } from "@testing-library/react";
import * as listings from "@/lib/listings";
import {
  type BrowseLayout,
  type BrowseListing,
  type BrowseListingsData,
  EMPTY_BROWSE_FILTERS,
  type MapPlaceListing,
  toBrowseView,
} from "@/lib/listings";

const fetchListingPageOf = mock(
  async (): Promise<{ status: "found"; page: number }> => ({
    status: "found",
    page: 3,
  }),
);

mock.module("@/lib/listings", () => ({ ...listings, fetchListingPageOf }));

const { useBrowsePicking } = await import("./use-browse-picking");

afterAll(() => mock.restore());

const view = toBrowseView(EMPTY_BROWSE_FILTERS, 1, "recent");
const data = {
  listings: [{ id: "on-screen" }],
  page: 1,
  totalPages: 4,
} as unknown as BrowseListingsData;
const onScreenIds = new Set(["on-screen"]);

const row = (id: string) =>
  ({
    id,
    title: `Annonce ${id}`,
    location: { latitude: 48.85, longitude: 2.35 },
  }) as unknown as BrowseListing;
const pin = (id: string) =>
  ({
    id,
    title: `Annonce ${id}`,
    location: { latitude: 48.85, longitude: 2.35 },
  }) as unknown as MapPlaceListing;

function setup(layout: BrowseLayout = "split") {
  const writeView = mock(() => undefined);
  const scrollTo = mock(() => true);
  const clearScroll = mock(() => undefined);
  const revealSplit = mock(() => undefined);
  const setLayout = mock(() => undefined);
  const focusOn = mock(() => undefined);
  const scrollToId = mock(() => true);

  const hook = renderHook(() =>
    useBrowsePicking({
      view,
      filters: EMPTY_BROWSE_FILTERS,
      sort: "recent",
      writeView,
      layout,
      setLayout,
      revealSplit,
      data,
      onScreenIds,
      scrollTo,
      clearScroll,
      tableRef: { current: { scrollToId } },
      mapRef: { current: { focusOn, framePlaces: () => undefined } },
    }),
  );

  return {
    ...hook,
    writeView,
    scrollTo,
    clearScroll,
    revealSplit,
    setLayout,
    focusOn,
    scrollToId,
  };
}

describe("useBrowsePicking", () => {
  test("selects an on-screen row without turning the page", () => {
    fetchListingPageOf.mockClear();
    const { result, focusOn, scrollToId } = setup();

    act(() => result.current.selectListing(row("on-screen")));

    expect(result.current.selection?.id).toBe("on-screen");
    expect(focusOn).toHaveBeenCalledTimes(1);
    expect(scrollToId).toHaveBeenCalledWith("on-screen");
    expect(fetchListingPageOf).not.toHaveBeenCalled();
  });

  test("turns to the page of an off-screen row", async () => {
    fetchListingPageOf.mockClear();
    const { result, writeView, scrollTo } = setup();

    act(() => result.current.selectListing(row("elsewhere")));

    expect(scrollTo).toHaveBeenCalledWith("elsewhere");
    await waitFor(() =>
      expect(writeView).toHaveBeenCalledWith(
        { filters: EMPTY_BROWSE_FILTERS, page: 3, sort: "recent" },
        "replace",
        undefined,
      ),
    );
  });

  test("reveals the list when a pin is picked from the map alone", () => {
    const { result, revealSplit } = setup("map");

    act(() => result.current.pickListing(pin("on-screen")));

    expect(revealSplit).toHaveBeenCalledTimes(1);
    expect(result.current.selection?.id).toBe("on-screen");
  });

  test("drops the scroll and keeps the page when the lookup fails", async () => {
    fetchListingPageOf.mockImplementationOnce(async () => {
      throw new Error("offline");
    });
    const { result, writeView, clearScroll } = setup();

    act(() => result.current.selectListing(row("elsewhere")));

    await waitFor(() => expect(clearScroll).toHaveBeenCalledTimes(1));
    expect(writeView).not.toHaveBeenCalled();
  });

  test("clears the selection", () => {
    const { result } = setup();

    act(() => result.current.selectListing(row("on-screen")));
    act(() => result.current.clearSelection());

    expect(result.current.selection).toBeNull();
  });
});
