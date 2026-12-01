/** Shared French formatting helpers, free of React/Next imports. */

/**
 * The display time zone, pinned because the app renders everywhere: without
 * it, the server (UTC in a container) and the browser (the reader's zone)
 * disagree on the same instant — different times at the hour boundary, and a
 * different calendar day for instants near midnight. Every reader is in
 * France, so one zone is both correct and hydration-safe.
 */
const DISPLAY_TIME_ZONE = "Europe/Paris";

export function plural(count: number, suffix = "s"): string {
  return count > 1 ? suffix : "";
}

/** The rounded share of `total` that `part` is; `clamp` caps it at 100. */
export function percentOf(part: number, total: number, clamp = false): number {
  if (total <= 0) return 0;
  const percent = Math.round((part / total) * 100);
  return clamp ? Math.min(100, percent) : percent;
}

/** The calendar month the reader sees, in the display zone. */
function zonedMonthYear(date: Date): { year: number; month: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: DISPLAY_TIME_ZONE,
    year: "numeric",
    month: "numeric",
  }).formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((part) => part.type === type)?.value);
  return { year: read("year"), month: read("month") };
}

export function formatDateRange(start: string, end: string): string {
  const s = new Date(start);
  const e = new Date(end);
  const sPart = zonedMonthYear(s);
  const ePart = zonedMonthYear(e);
  const sameMonth = sPart.month === ePart.month && sPart.year === ePart.year;

  if (sameMonth) {
    const startDay = s.toLocaleDateString("fr-FR", {
      day: "numeric",
      timeZone: DISPLAY_TIME_ZONE,
    });
    const endDate = e.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      timeZone: DISPLAY_TIME_ZONE,
    });
    return `Du ${startDay} au ${endDate}`;
  }

  const opts: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    timeZone: DISPLAY_TIME_ZONE,
  };
  return `Du ${s.toLocaleDateString("fr-FR", opts)} au ${e.toLocaleDateString(
    "fr-FR",
    opts,
  )}`;
}

export function formatRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffHours < 1) return "il y a moins d'une heure";
  if (diffHours < 24) return `il y a ${diffHours} heure${plural(diffHours)}`;
  if (diffDays === 1) return "hier";
  if (diffDays < 7) return `il y a ${diffDays} jours`;
  const weeks = Math.floor(diffDays / 7);
  return `il y a ${weeks} semaine${plural(weeks)}`;
}

/**
 * A period's length in days, both ends included — « 8 jours » for the 15th to
 * the 22nd. Calendar days: the bounds are read as dates, not instants.
 */
export function formatDurationDays(start: string, end: string): string {
  const day = (iso: string) => Date.UTC(...ymd(iso));
  const days = Math.round((day(end) - day(start)) / 86_400_000) + 1;
  return `${days} jour${plural(days)}`;
}

function ymd(iso: string): [number, number, number] {
  const date = new Date(iso);
  return [date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()];
}

/** A single day without the year — « 15 sept. » — for periods drawn on two lines. */
export function formatDayMonth(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    timeZone: DISPLAY_TIME_ZONE,
  });
}

/**
 * Widens a `YYYY-MM-DD` input value to an ISO instant; `endOfDay` lands on the
 * last millisecond, so an upper bound includes the day picked.
 */
export function toIsoDayBound(
  date: string,
  endOfDay = false,
): string | undefined {
  if (!date) {
    return undefined;
  }
  const parsed = new Date(
    `${date}${endOfDay ? "T23:59:59.999Z" : "T00:00:00.000Z"}`,
  );
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
}

/** Absolute date in French — e.g. « 10 janv. 2026 ». */
export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: DISPLAY_TIME_ZONE,
  });
}

/** Absolute date and time in French — e.g. « 10 janv. 2026 à 14:32 ». */
export function formatDateTime(dateStr: string): string {
  const time = new Date(dateStr).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: DISPLAY_TIME_ZONE,
  });
  return `${formatDate(dateStr)} à ${time}`;
}
