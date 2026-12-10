import { afterEach, describe, expect, test } from "bun:test";
import { renderHook, waitFor } from "@testing-library/react";
import { usePlaceSuggestions } from "./use-place-suggestions";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

const jsonResponse = (body: unknown, ok = true) =>
  new Response(JSON.stringify(body), {
    status: ok ? 200 : 500,
    headers: { "content-type": "application/json" },
  });

describe("usePlaceSuggestions", () => {
  test("stays idle below two characters", () => {
    const { result } = renderHook(() => usePlaceSuggestions("a"));

    expect(result.current.status).toBe("idle");
    expect(result.current.suggestions).toEqual({
      communes: [],
      departements: [],
    });
  });

  test("debounces and loads a suggestion once", async () => {
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      return jsonResponse({
        communes: [{ nom: "Paris" }],
        departements: [],
      });
    }) as unknown as typeof fetch;

    const { result } = renderHook(() => usePlaceSuggestions("Paris"));

    await waitFor(() => expect(result.current.status).toBe("ready"), {
      timeout: 2000,
    });
    expect(calls).toBe(1);
    expect(result.current.suggestions.communes).toHaveLength(1);
  });

  test("reports an error answer", async () => {
    globalThis.fetch = (async () =>
      jsonResponse({}, false)) as unknown as typeof fetch;

    const { result } = renderHook(() => usePlaceSuggestions("Lyon"));

    await waitFor(() => expect(result.current.status).toBe("error"), {
      timeout: 2000,
    });
  });
});
