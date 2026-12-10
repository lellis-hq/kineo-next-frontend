import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  mock,
  test,
} from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { browseViewFromParams, EMPTY_BROWSE_FILTERS } from "@/lib/listings";

let search = "";

mock.module("next/navigation", () => ({
  usePathname: () => "/listings",
  useSearchParams: () => new URLSearchParams(search),
}));

const { useBrowseView } = await import("./use-browse-view");

const replaceState = mock(
  (_data: unknown, _title: string, _url?: string | URL | null) => undefined,
);
const pushState = mock(
  (_data: unknown, _title: string, _url?: string | URL | null) => undefined,
);
const originalReplace = window.history.replaceState.bind(window.history);
const originalPush = window.history.pushState.bind(window.history);

beforeEach(() => {
  search = "";
  replaceState.mockClear();
  pushState.mockClear();
  window.history.replaceState =
    replaceState as typeof window.history.replaceState;
  window.history.pushState = pushState as typeof window.history.pushState;
});

afterEach(() => {
  window.history.replaceState = originalReplace;
  window.history.pushState = originalPush;
});

afterAll(() => mock.restore());

const lastWrittenView = () => {
  const call = replaceState.mock.calls.at(-1) ?? pushState.mock.calls.at(-1);
  const url = String(call?.[2] ?? "");
  return browseViewFromParams(new URLSearchParams(url.split("?")[1] ?? ""));
};

describe("useBrowseView", () => {
  test("reads the filters, page and sort from the URL", () => {
    search = "specialty=DENTIST&page=2&sort=startDate";
    const { result } = renderHook(() => useBrowseView());

    expect(result.current.filters.specialty).toBe("DENTIST");
    expect(result.current.page).toBe(2);
    expect(result.current.sort).toBe("startDate");
    expect(result.current.filtered).toBe(true);
  });

  test("starts from the empty view without parameters", () => {
    const { result } = renderHook(() => useBrowseView());

    expect(result.current.filters).toEqual(EMPTY_BROWSE_FILTERS);
    expect(result.current.page).toBe(1);
    expect(result.current.filtered).toBe(false);
  });

  test("pushes a page turn and replaces a filter change, back to page one", () => {
    const { result } = renderHook(() => useBrowseView());

    act(() => result.current.changePage(3));
    expect(pushState).toHaveBeenCalledTimes(1);
    expect(lastWrittenView().page).toBe(3);

    act(() => result.current.applyFilters({ city: "Paris" }));
    const view = lastWrittenView();
    expect(view.page).toBe(1);
    expect(view.filters.city).toBe("Paris");
  });

  test("keeps the layout in the URL", () => {
    const { result } = renderHook(() => useBrowseView());

    act(() => result.current.setLayout("list"));

    expect(result.current.layout).toBe("list");
    const url = String(replaceState.mock.calls.at(-1)?.[2] ?? "");
    expect(new URLSearchParams(url.split("?")[1] ?? "").get("view")).toBe(
      "list",
    );
  });

  test("resets every filter", () => {
    search = "specialty=DENTIST";
    const { result } = renderHook(() => useBrowseView());

    act(() => result.current.resetFilters());

    expect(lastWrittenView().filters).toEqual(EMPTY_BROWSE_FILTERS);
  });
});
