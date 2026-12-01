import { describe, expect, test } from "bun:test";
import {
  formatDate,
  formatDateRange,
  formatDateTime,
  formatDayMonth,
  formatDurationDays,
  formatRelativeTime,
} from "./format";

const ago = (hours: number) =>
  new Date(Date.now() - hours * 3_600_000).toISOString();

describe("formatRelativeTime", () => {
  test("agrees in number with a single hour or week", () => {
    expect(formatRelativeTime(ago(1))).toBe("il y a 1 heure");
    expect(formatRelativeTime(ago(8 * 24))).toBe("il y a 1 semaine");
  });

  test("keeps the plural above one", () => {
    expect(formatRelativeTime(ago(3))).toBe("il y a 3 heures");
    expect(formatRelativeTime(ago(15 * 24))).toBe("il y a 2 semaines");
  });
});

describe("time-zone-pinned formatting", () => {
  // Late-evening instants are where the server (UTC) and a Paris browser
  // disagree; every expectation below is the Paris answer, whatever the
  // machine running the tests has as its local zone.
  const instant = "2026-03-15T22:30:00Z";

  test("formatDateTime reads the Paris clock, not the runtime zone", () => {
    expect(formatDateTime(instant)).toBe("15 mars 2026 à 23:30");
  });

  test("formatDayMonth and formatDate agree with it", () => {
    expect(formatDayMonth(instant)).toBe("15 mars");
    expect(formatDate(instant)).toBe("15 mars 2026");
  });

  test("an instant before midnight UTC stays on its Paris day", () => {
    expect(formatDayMonth("2026-03-15T23:59:00Z")).toBe("16 mars");
  });

  test("formatDateRange decides 'same month' in the display zone", () => {
    // Same UTC day, but 23:30Z is already the next day in Paris.
    expect(
      formatDateRange("2026-01-31T22:00:00Z", "2026-01-31T23:30:00Z"),
    ).toBe("Du 31 janv. au 1 févr.");
  });
});

describe("formatDurationDays", () => {
  test("counts both ends of the period", () => {
    expect(formatDurationDays("2027-02-15", "2027-02-22")).toBe("8 jours");
  });

  test("reads ISO instants as their calendar day", () => {
    expect(
      formatDurationDays(
        "2027-02-15T00:00:00.000Z",
        "2027-02-15T23:59:59.000Z",
      ),
    ).toBe("1 jour");
  });
});
