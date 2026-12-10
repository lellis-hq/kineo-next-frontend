import { afterAll, describe, expect, mock, test } from "bun:test";
import { renderHook, waitFor } from "@testing-library/react";
import * as listings from "@/lib/listings";
import {
  type BrowseFacets,
  type BrowsePlacesData,
  EMPTY_BROWSE_FILTERS,
  toBrowseView,
} from "@/lib/listings";

const facetsSentinel = {
  bySpecialty: [{ key: "DENTIST", count: 9 }],
} as unknown as BrowseFacets;
const placesSentinel = {
  places: [{ id: "place-1" }],
} as unknown as BrowsePlacesData;
const fetchFacets = mock(async () => facetsSentinel);
const fetchBrowsePlaces = mock(async () => placesSentinel);

mock.module("@/lib/listings", () => ({
  ...listings,
  fetchFacets,
  fetchBrowsePlaces,
}));

const { useBrowseFacets, useBrowsePlaces } = await import(
  "./use-browse-side-data"
);

afterAll(() => mock.restore());

const viewAt = (city: string) =>
  toBrowseView({ ...EMPTY_BROWSE_FILTERS, city }, 1, "recent");
const initialFacets = { bySpecialty: [] } as unknown as BrowseFacets;
const initialPlaces = { places: [] } as unknown as BrowsePlacesData;

describe("useBrowseSideData", () => {
  test("keeps the seeded facets for their key and fetches another", async () => {
    fetchFacets.mockClear();
    const { result, rerender } = renderHook(
      ({ view }) => useBrowseFacets(initialFacets, view),
      { initialProps: { view: viewAt("Paris") } },
    );

    expect(result.current.facets).toBe(initialFacets);
    expect(fetchFacets).not.toHaveBeenCalled();

    rerender({ view: viewAt("Lyon") });

    await waitFor(() => expect(result.current.facets).toBe(facetsSentinel));
    expect(fetchFacets).toHaveBeenCalledTimes(1);
  });

  test("fetches the places for a new filter", async () => {
    fetchBrowsePlaces.mockClear();
    const { result, rerender } = renderHook(
      ({ view }) => useBrowsePlaces(initialPlaces, view),
      { initialProps: { view: viewAt("Nice") } },
    );

    rerender({ view: viewAt("Marseille") });

    await waitFor(() => expect(result.current.places).toBe(placesSentinel));
  });

  test("does not fetch the places while the map is disabled", () => {
    fetchBrowsePlaces.mockClear();
    renderHook(() => useBrowsePlaces(initialPlaces, viewAt("Bordeaux"), false));

    expect(fetchBrowsePlaces).not.toHaveBeenCalled();
  });
});
