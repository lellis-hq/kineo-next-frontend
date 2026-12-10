import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import type { Map as MapLibreMap } from "maplibre-gl";
import { useMapViewport } from "./use-map-viewport";

function fakeMap() {
  const handlers = new Map<string, Set<() => void>>();
  let zoom = 11;

  const map = {
    on: (event: string, handler: () => void) => {
      const set = handlers.get(event) ?? new Set();
      set.add(handler);
      handlers.set(event, set);
    },
    off: (event: string, handler: () => void) => {
      handlers.get(event)?.delete(handler);
    },
    getCenter: () => ({ lng: 2.35, lat: 48.85 }),
    getZoom: () => zoom,
  } as unknown as MapLibreMap;

  return {
    map,
    zoomTo: (next: number) => {
      zoom = next;
    },
    fire: (event: string) =>
      act(() => {
        for (const handler of handlers.get(event) ?? []) handler();
      }),
    listeners: (event: string) => handlers.get(event)?.size ?? 0,
  };
}

describe("useMapViewport", () => {
  test("stays null until the map is ready", () => {
    const { map } = fakeMap();
    const mapRef = { current: map };
    const { result } = renderHook(() => useMapViewport(mapRef, false));

    expect(result.current).toBeNull();
  });

  test("reads the settled viewport and follows the next move", () => {
    const { map, fire, zoomTo } = fakeMap();
    const mapRef = { current: map };
    const { result } = renderHook(() => useMapViewport(mapRef, true));

    expect(result.current).toEqual({ zoom: 11, center: [2.35, 48.85] });

    zoomTo(14);
    fire("zoomend");

    expect(result.current?.zoom).toBe(14);
  });

  test("removes its listeners on unmount", () => {
    const { map, listeners } = fakeMap();
    const mapRef = { current: map };
    const { unmount } = renderHook(() => useMapViewport(mapRef, true));

    expect(listeners("zoomend")).toBe(1);
    expect(listeners("moveend")).toBe(1);

    unmount();

    expect(listeners("zoomend")).toBe(0);
    expect(listeners("moveend")).toBe(0);
  });
});
