import { describe, expect, it } from "vitest";
import {
  addDays,
  daysBetween,
  daysInMonth,
  firstOfNextMonth,
  formatLongDate,
  formatShortDate,
  isPayday,
  nextPaydayAfter,
  parseIso,
  START_DATE,
  weekday,
} from "./calendar.ts";

const zone: string | undefined = import.meta.env.TZ;

describe(`calendar in ${zone ?? "the default time zone"}`, () => {
  it("runs in the requested time zone", () => {
    expect(zone).toBeDefined();
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(zone);
  });

  it("knows month lengths, including leap years", () => {
    expect(daysInMonth(2027, 2)).toBe(28);
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2100, 2)).toBe(28);
    expect(daysInMonth(2000, 2)).toBe(29);
    expect(daysInMonth(2027, 4)).toBe(30);
    expect(daysInMonth(2027, 12)).toBe(31);
  });

  it("puts paydays on the 15th and the 30th", () => {
    expect(isPayday("2027-01-15")).toBe(true);
    expect(isPayday("2027-01-30")).toBe(true);
    expect(isPayday("2027-01-31")).toBe(false);
    expect(isPayday("2027-01-14")).toBe(false);
  });

  it("uses the last day of February as the second payday", () => {
    expect(isPayday("2027-02-28")).toBe(true);
    expect(isPayday("2028-02-28")).toBe(false);
    expect(isPayday("2028-02-29")).toBe(true);
    expect(nextPaydayAfter("2027-02-15")).toBe("2027-02-28");
    expect(nextPaydayAfter("2028-02-15")).toBe("2028-02-29");
  });

  it("finds the next payday, including across the year end", () => {
    expect(nextPaydayAfter(START_DATE)).toBe("2027-01-15");
    expect(nextPaydayAfter("2027-01-15")).toBe("2027-01-30");
    expect(nextPaydayAfter("2027-01-30")).toBe("2027-02-15");
    expect(nextPaydayAfter("2027-01-31")).toBe("2027-02-15");
    expect(nextPaydayAfter("2027-12-30")).toBe("2028-01-15");
    expect(nextPaydayAfter("2027-12-31")).toBe("2028-01-15");
  });

  it("adds days across months, years, and daylight-saving changes", () => {
    expect(addDays("2027-12-31", 1)).toBe("2028-01-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2027-03-13", 1)).toBe("2027-03-14");
    expect(addDays("2027-11-06", 2)).toBe("2027-11-08");
    expect(addDays(START_DATE, -365)).toBe("2026-01-01");
    expect(daysBetween("2027-03-01", "2027-11-30")).toBe(274);
    expect(daysBetween(START_DATE, "2026-12-31")).toBe(-1);
    expect(firstOfNextMonth("2027-12-15")).toBe("2028-01-01");
  });

  it("reads weekdays in UTC", () => {
    expect(weekday(START_DATE)).toBe(5);
    expect(weekday("2027-01-03")).toBe(0);
  });

  it("formats dates in UTC whatever the local zone", () => {
    expect(formatShortDate("2027-01-30")).toBe("Jan 30");
    expect(formatLongDate("2027-01-01")).toBe("Jan 1, 2027");
    expect(formatLongDate("2027-12-31")).toBe("Dec 31, 2027");
  });

  it("rejects malformed and impossible dates", () => {
    for (const bad of [
      "",
      "2027-1-15",
      "2027-01-15T00:00:00Z",
      "15-01-2027",
      "2027/01/15",
      "2027-13-01",
      "2027-00-10",
      "2027-02-29",
      "2027-04-31",
      "2027-01-00",
      " 2027-01-15",
      "abcd-ef-gh",
    ]) {
      expect(parseIso(bad), bad).toBeNull();
    }
    expect(parseIso("2028-02-29")).toEqual({ year: 2028, month: 2, day: 29 });
    expect(() => addDays("2027-02-30", 1)).toThrow(RangeError);
  });
});
