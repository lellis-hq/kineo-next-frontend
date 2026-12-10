import { afterAll, describe, expect, mock, test } from "bun:test";
import { act, render } from "@testing-library/react";

let created = 0;
let removed = 0;
let throwOnCreate = false;
let loadHandler: (() => void) | null = null;

class FakeMap {
  constructor() {
    if (throwOnCreate) throw new Error("no webgl");
    created += 1;
  }
  addControl() {}
  on(event: string, handler: () => void) {
    if (event === "load") loadHandler = handler;
  }
  remove() {
    removed += 1;
  }
}

const setWorkerUrl = mock(() => undefined);

mock.module("maplibre-gl", () => ({
  Map: FakeMap,
  AttributionControl: class {},
  NavigationControl: class {},
  setWorkerUrl,
}));

const { useMapInstance } = await import("./use-map-instance");

afterAll(() => mock.restore());

function Host() {
  const { containerRef, ready, failed } = useMapInstance();
  return (
    <div
      ref={containerRef}
      data-testid="host"
      data-ready={ready}
      data-failed={failed}
    />
  );
}

describe("useMapInstance", () => {
  test("creates the map once, reports readiness and tears it down", () => {
    created = 0;
    removed = 0;
    throwOnCreate = false;
    const { getByTestId, unmount } = render(<Host />);

    expect(created).toBe(1);
    expect(setWorkerUrl).toHaveBeenCalled();
    expect(getByTestId("host").getAttribute("data-ready")).toBe("false");

    act(() => loadHandler?.());
    expect(getByTestId("host").getAttribute("data-ready")).toBe("true");

    unmount();
    expect(removed).toBe(1);
  });

  test("reports a WebGL failure instead of throwing", () => {
    throwOnCreate = true;
    const { getByTestId } = render(<Host />);

    expect(getByTestId("host").getAttribute("data-failed")).toBe("true");
    throwOnCreate = false;
  });
});
