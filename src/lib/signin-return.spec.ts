import { describe, expect, test } from "bun:test";
import { signinPath } from "./signin-return";

describe("signinPath", () => {
  test("carries an internal destination in the query string", () => {
    expect(signinPath("/applications/42")).toBe(
      "/signin?returnTo=%2Fapplications%2F42",
    );
  });

  test("keeps the query string of the abandoned view", () => {
    expect(signinPath("/listings?specialty=GP&page=2")).toBe(
      `/signin?returnTo=${encodeURIComponent("/listings?specialty=GP&page=2")}`,
    );
  });

  test("stays plain when there is nothing to restore", () => {
    expect(signinPath(null)).toBe("/signin");
    expect(signinPath(undefined)).toBe("/signin");
    expect(signinPath("/")).toBe("/signin");
  });

  test("degrades an external or malformed destination to plain /signin", () => {
    expect(signinPath("https://evil.example")).toBe("/signin");
    expect(signinPath("/\\evil.example")).toBe("/signin");
    expect(signinPath("javascript:alert(1)")).toBe("/signin");
  });
});
