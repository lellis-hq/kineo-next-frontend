import { afterEach, describe, expect, test } from "bun:test";
import { allowGeoRequest, geoRequestKey, resetGeoLimits } from "./rate-limit";

afterEach(() => {
  resetGeoLimits();
});

describe("geoRequestKey", () => {
  test("takes the first address of a proxied chain", () => {
    expect(geoRequestKey("203.0.113.7, 10.0.0.1")).toBe("203.0.113.7");
  });

  test("falls back when no address is known", () => {
    expect(geoRequestKey(null)).toBe("unknown");
    expect(geoRequestKey("   ")).toBe("unknown");
  });
});

describe("allowGeoRequest", () => {
  const START = 1_000_000;

  test("admits a burst within the window, then refuses", () => {
    for (let i = 0; i < 30; i += 1) {
      expect(allowGeoRequest("a", START + i)).toBe(true);
    }
    expect(allowGeoRequest("a", START + 31)).toBe(false);
  });

  test("the window slides: old hits stop counting", () => {
    for (let i = 0; i < 30; i += 1) {
      allowGeoRequest("b", START + i);
    }
    expect(allowGeoRequest("b", START + 31)).toBe(false);
    expect(allowGeoRequest("b", START + 60_000)).toBe(true);
  });

  test("callers are independent", () => {
    for (let i = 0; i < 30; i += 1) {
      allowGeoRequest("c", START);
    }
    expect(allowGeoRequest("c", START)).toBe(false);
    expect(allowGeoRequest("d", START)).toBe(true);
  });
});
