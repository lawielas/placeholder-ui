/**
 * Days as "YYYY-MM-DD" text, handled as UTC midnights: no daylight saving and
 * no time zones, so adding a day is always one day and a date never shifts.
 */
export function parseDay(iso: string) {
  return new Date(`${iso}T00:00:00Z`);
}

export function toIso(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number) {
  return toIso(new Date(parseDay(iso).getTime() + days * 86_400_000));
}

/** The same day in another month, or that month's last day (31 January → 28 February). */
export function addMonths(iso: string, months: number) {
  const date = parseDay(iso);
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(date.getUTCDate(), last));
  return toIso(target);
}

/** The visitor's own calendar date. Read it in the browser only: a server has its own. */
export function todayIso() {
  const now = new Date();
  return toIso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

/** "Mar 3, 2026" and the like; text that isn't a date is shown as it is. */
export function formatDay(iso: string, options: Intl.DateTimeFormatOptions = { dateStyle: "medium" }, locale = "en-US") {
  const date = parseDay(iso);
  return Number.isNaN(date.getTime()) ? iso : new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(date);
}

/** Six weeks of days covering a month, so a calendar never changes height. */
export function monthGrid(iso: string, weekStart: "monday" | "sunday") {
  const first = `${iso.slice(0, 8)}01`;
  const offset = (parseDay(first).getUTCDay() - (weekStart === "monday" ? 1 : 0) + 7) % 7;
  return Array.from({ length: 6 }, (_, week) => Array.from({ length: 7 }, (_, day) => addDays(first, week * 7 + day - offset)));
}
