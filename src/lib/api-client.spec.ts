import { describe, expect, test } from "bun:test";
import { unwrapCollection } from "./api-client";

describe("unwrapCollection", () => {
  test("reads a bare array as the whole collection", () => {
    const shape = unwrapCollection<string>(["a", "b"]);
    expect(shape).toEqual({ kind: "array", rows: ["a", "b"] });
  });

  test("reads the envelope's rows and meta", () => {
    const shape = unwrapCollection<string, { total: number }>({
      data: ["a"],
      meta: { total: 1 },
    });
    expect(shape).toEqual({
      kind: "envelope",
      rows: ["a"],
      meta: { total: 1 },
    });
  });

  test("a null or non-array `data` is contract drift, not an empty collection", () => {
    expect(unwrapCollection({ data: null, meta: {} }).kind).toBe("unknown");
    expect(unwrapCollection({ data: { rows: [] }, meta: {} }).kind).toBe(
      "unknown",
    );
  });

  test("everything else — including a 404's null — answers empty rows", () => {
    expect(unwrapCollection(null)).toEqual({ kind: "unknown", rows: [] });
    expect(unwrapCollection("nope")).toEqual({ kind: "unknown", rows: [] });
    expect(unwrapCollection({ data: [] })).toEqual({
      kind: "unknown",
      rows: [],
    });
  });
});
