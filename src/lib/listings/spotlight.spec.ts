import { describe, expect, it } from "bun:test";
import { spotlightClass } from "./spotlight";

describe("spotlightClass", () => {
  it("leaves every row but the picked one alone", () => {
    const spotlight = { id: "l1", nonce: 1, fromPage: 1 };

    expect(spotlightClass(spotlight, "l2")).toBeUndefined();
    expect(spotlightClass(null, "l1")).toBeUndefined();
  });

  it("marks the picked row", () => {
    expect(spotlightClass({ id: "l1", nonce: 1, fromPage: 1 }, "l1")).toBe(
      "row-spotlight",
    );
  });
});
