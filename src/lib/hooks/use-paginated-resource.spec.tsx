import { afterAll, describe, expect, mock, test } from "bun:test";
import { renderHook, waitFor } from "@testing-library/react";
import { mockNextNavigation } from "../../../test-mocks/next-navigation";

mockNextNavigation();
const { usePaginatedResource } = await import("./use-paginated-resource");

afterAll(() => mock.restore());

interface Page {
  rows: string[];
}

const initialData: Page = { rows: ["seed"] };

describe("usePaginatedResource", () => {
  test("adopts the server payload on the default view without fetching", () => {
    let calls = 0;
    const { result } = renderHook(() =>
      usePaginatedResource<Page, string>({
        initialData,
        view: "all",
        isDefaultView: (view) => view === "all",
        load: async (view) => {
          calls += 1;
          return { rows: [view] };
        },
      }),
    );

    expect(result.current.data).toEqual({ rows: ["seed"] });
    expect(calls).toBe(0);
  });

  test("fetches a non-default view", async () => {
    const { result, rerender } = renderHook(
      ({ view }: { view: string }) =>
        usePaginatedResource<Page, string>({
          initialData,
          view,
          isDefaultView: (current) => current === "all",
          load: async (current) => ({ rows: [current] }),
        }),
      { initialProps: { view: "all" } },
    );

    rerender({ view: "open" });

    await waitFor(() =>
      expect(result.current.data).toEqual({ rows: ["open"] }),
    );
  });

  test("ignores a superseded answer", async () => {
    const resolvers: Record<string, (page: Page) => void> = {};
    const { result, rerender } = renderHook(
      ({ view }: { view: string }) =>
        usePaginatedResource<Page, string>({
          initialData,
          view,
          isDefaultView: (current) => current === "all",
          load: (current) =>
            new Promise<Page>((resolve) => {
              resolvers[current] = resolve;
            }),
        }),
      { initialProps: { view: "all" } },
    );

    rerender({ view: "open" });
    rerender({ view: "filled" });

    resolvers.filled?.({ rows: ["filled"] });
    await waitFor(() =>
      expect(result.current.data).toEqual({ rows: ["filled"] }),
    );

    resolvers.open?.({ rows: ["open"] });
    await Promise.resolve();
    await Promise.resolve();

    expect(result.current.data).toEqual({ rows: ["filled"] });
  });

  test("surfaces a rejection as error instead of throwing", async () => {
    const { result, rerender } = renderHook(
      ({ view }: { view: string }) =>
        usePaginatedResource<Page, string>({
          initialData,
          view,
          isDefaultView: (current) => current === "all",
          load: async () => {
            throw new Error("boom");
          },
        }),
      { initialProps: { view: "all" } },
    );

    rerender({ view: "open" });

    await waitFor(() => expect(result.current.error).toBeInstanceOf(Error));
  });
});
