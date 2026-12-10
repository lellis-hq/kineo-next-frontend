import { describe, expect, mock, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import type { Map as MapLibreMap, Popup } from "maplibre-gl";
import { useMapDismiss } from "./use-map-dismiss";

function fakeMap(container: HTMLElement) {
  const handlers = new Map<string, (event: unknown) => void>();
  const map = {
    on: (event: string, handler: (event: unknown) => void) => {
      handlers.set(event, handler);
    },
    off: (event: string) => {
      handlers.delete(event);
    },
    getContainer: () => container,
  } as unknown as MapLibreMap;

  return {
    map,
    click: (event: unknown) => {
      act(() => handlers.get("click")?.(event));
    },
    registered: () => handlers.has("click"),
  };
}

function setup(ready = true) {
  const container = document.createElement("div");
  document.body.append(container);
  const { map, click, registered } = fakeMap(container);
  const remove = mock(() => undefined);
  const popupRef: { current: Popup | null } = {
    current: { remove } as unknown as Popup,
  };
  const onSelectionClear = mock(() => undefined);

  const view = renderHook(() =>
    useMapDismiss({
      mapRef: { current: map },
      ready,
      popupRef,
      onSelectionClear,
    }),
  );

  return {
    ...view,
    container,
    click,
    registered,
    remove,
    popupRef,
    onSelectionClear,
  };
}

describe("useMapDismiss", () => {
  test("drops the popup and the selection on a background click", () => {
    const { click, remove, popupRef, onSelectionClear } = setup();

    click({ originalEvent: { target: document.body, detail: 1 } });

    expect(remove).toHaveBeenCalledTimes(1);
    expect(popupRef.current).toBeNull();
    expect(onSelectionClear).toHaveBeenCalledTimes(1);
  });

  test("ignores the second click of a double-click", () => {
    const { click, remove } = setup();

    click({ originalEvent: { target: document.body, detail: 2 } });

    expect(remove).not.toHaveBeenCalled();
  });

  test("ignores a click that came from inside the popup", () => {
    const { click, remove } = setup();
    const popup = document.createElement("div");
    popup.className = "maplibregl-popup";
    document.body.append(popup);

    click({ originalEvent: { target: popup, detail: 1 } });

    expect(remove).not.toHaveBeenCalled();
  });

  test("dismisses on Escape from the page or the map", () => {
    const { container, remove, onSelectionClear } = setup();

    document.body.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(remove).toHaveBeenCalledTimes(1);

    container.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    expect(onSelectionClear).toHaveBeenCalledTimes(2);
  });

  test("leaves Escape alone outside the map", () => {
    const { remove } = setup();
    const outside = document.createElement("input");
    document.body.append(outside);

    outside.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );

    expect(remove).not.toHaveBeenCalled();
  });

  test("waits for the map to be ready", () => {
    const { registered } = setup(false);

    expect(registered()).toBe(false);
  });
});
