import { afterAll, describe, expect, mock, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import type { Map as MapLibreMap } from "maplibre-gl";
import type { MapPlace } from "@/lib/listings";

const rebuildCalls: string[][] = [];
const removed: string[] = [];
const painted: unknown[] = [];
const opened: unknown[] = [];
const framed: unknown[] = [];
const flown: unknown[] = [];

mock.module("@/lib/map/clustering", () => ({
  clusterPlaces: (_map: unknown, places: MapPlace[]) => places,
}));
mock.module("@/lib/map/markers", () => ({
  rebuildMarkers: (
    _map: unknown,
    clusters: MapPlace[],
    markers: Map<string, { remove: () => void }>,
  ) => {
    rebuildCalls.push(clusters.map((cluster) => String(cluster.key)));
    for (const cluster of clusters) {
      const key = String(cluster.key);
      if (!markers.has(key)) {
        markers.set(key, { remove: () => removed.push(key) });
      }
    }
  },
  paintStates: (...args: unknown[]) => painted.push(args),
}));
mock.module("@/lib/map/popup", () => ({
  openCardForSelected: (...args: unknown[]) => opened.push(args),
}));
mock.module("@/lib/map/popup-card", () => ({
  markSelectedEntry: () => undefined,
}));
mock.module("@/lib/map/camera", () => ({
  fitToPlaces: (_map: unknown, places: unknown) => framed.push(places),
  flyToPoint: (_map: unknown, point: unknown) => flown.push(point),
}));
mock.module("@/lib/map/camera-target", () => ({
  framingKey: (places: MapPlace[]) =>
    places.map((place) => String(place.key)).join("|"),
}));

const { useMapMarkers } = await import("./use-map-markers");

afterAll(() => mock.restore());

function fakeMap() {
  const map = {
    on: () => undefined,
    off: () => undefined,
    getCenter: () => ({ lng: 2.35, lat: 48.85 }),
    getZoom: () => 11,
    getContainer: () => document.body,
  } as unknown as MapLibreMap;
  return { current: map };
}

const place = (key: string) =>
  ({ key, count: 1, id: key }) as unknown as MapPlace;

function setup(places: MapPlace[]) {
  const mapRef = fakeMap();
  const hook = renderHook(
    ({ value }) =>
      useMapMarkers({
        mapRef,
        places: value,
        ready: true,
        hoveredListingId: null,
        selectedListing: null,
      }),
    { initialProps: { value: places } },
  );
  return { ...hook, mapRef };
}

describe("useMapMarkers", () => {
  test("rebuilds only when the cluster set changes", () => {
    rebuildCalls.length = 0;
    const { rerender } = setup([place("a"), place("b")]);

    expect(rebuildCalls.at(-1)).toEqual(["a", "b"]);

    const settled = rebuildCalls.length;
    rerender({ value: [place("a"), place("b")] });
    expect(rebuildCalls.length).toBe(settled);

    rerender({ value: [place("a")] });
    expect(rebuildCalls.at(-1)).toEqual(["a"]);
  });

  test("frames a new set of places", () => {
    framed.length = 0;
    const { rerender } = setup([place("c")]);
    expect(framed).toHaveLength(1);

    rerender({ value: [place("c"), place("d")] });
    expect(framed).toHaveLength(2);
  });

  test("removes every marker on unmount", () => {
    removed.length = 0;
    const { unmount } = setup([place("e"), place("f")]);

    unmount();

    expect(removed.sort()).toEqual(["e", "f"]);
  });

  test("flies to a point on demand", () => {
    flown.length = 0;
    const { result } = setup([place("g")]);

    act(() => result.current.focusOn({ latitude: 48.85, longitude: 2.35 }));

    expect(flown).toEqual([{ latitude: 48.85, longitude: 2.35 }]);
  });
});
