/**
 * Simulated calendar. Every date is a UTC "YYYY-MM-DD" string so results never depend on the
 * visitor's time zone. Dates are built only with `Date.UTC` and read only with `getUTC*`.
 */

const DAY_MS = 86_400_000;
const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/** The first day of every simulation. Fixed so prices and events are the same for everyone. */
export const START_DATE = "2027-01-01";

export interface DateParts {
  year: number;
  /** 1 to 12. */
  month: number;
  day: number;
}

/** Number of days in a month (`month` is 1 to 12). Day 0 of the next month is the last day of this one. */
export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Parses a strict "YYYY-MM-DD" string. Returns `null` for anything malformed or impossible, such as "2027-02-30". */
export function parseIso(iso: string): DateParts | null {
  const match = ISO_PATTERN.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

function requireParts(iso: string): DateParts {
  const parts = parseIso(iso);
  if (!parts) throw new RangeError(`Invalid ISO date: ${iso}`);
  return parts;
}

function toEpoch({ year, month, day }: DateParts): number {
  return Date.UTC(year, month - 1, day);
}

function fromEpoch(ms: number): string {
  const date = new Date(ms);
  const year = String(date.getUTCFullYear()).padStart(4, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function toIso(parts: DateParts): string {
  return fromEpoch(toEpoch(parts));
}

export function addDays(iso: string, days: number): string {
  return fromEpoch(toEpoch(requireParts(iso)) + days * DAY_MS);
}

/** Whole days from `from` to `to`. Negative when `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  return Math.round((toEpoch(requireParts(to)) - toEpoch(requireParts(from))) / DAY_MS);
}

/** 0 is Sunday, 6 is Saturday. */
export function weekday(iso: string): number {
  return new Date(toEpoch(requireParts(iso))).getUTCDay();
}

export function isWeekday(iso: string): boolean {
  const day = weekday(iso);
  return day >= 1 && day <= 5;
}

/** The second payday of a month: the 30th, or the last day when the month is shorter. */
export function secondPayday(year: number, month: number): number {
  return Math.min(30, daysInMonth(year, month));
}

/** Paydays fall on the 15th and on the 30th (or the month's last day if it has fewer than 30 days). */
export function isPayday(iso: string): boolean {
  const { year, month, day } = requireParts(iso);
  return day === 15 || day === secondPayday(year, month);
}

/** The first payday strictly after `iso`. */
export function nextPaydayAfter(iso: string): string {
  const { year, month, day } = requireParts(iso);
  if (day < 15) return toIso({ year, month, day: 15 });
  const second = secondPayday(year, month);
  if (day < second) return toIso({ year, month, day: second });
  return month === 12 ? toIso({ year: year + 1, month: 1, day: 15 }) : toIso({ year, month: month + 1, day: 15 });
}

/** The first day of the month after `iso`. */
export function firstOfNextMonth(iso: string): string {
  const { year, month } = requireParts(iso);
  return month === 12 ? toIso({ year: year + 1, month: 1, day: 1 }) : toIso({ year, month: month + 1, day: 1 });
}

export function dateForDay(dayIndex: number, start: string = START_DATE): string {
  return addDays(start, dayIndex);
}

const shortFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const longFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const weekdayFormat = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" });

/** "Jan 30" */
export function formatShortDate(iso: string): string {
  return shortFormat.format(toEpoch(requireParts(iso)));
}

/** "Jan 30, 2027" */
export function formatLongDate(iso: string): string {
  return longFormat.format(toEpoch(requireParts(iso)));
}

/** "Sat" */
export function formatWeekday(iso: string): string {
  return weekdayFormat.format(toEpoch(requireParts(iso)));
}
