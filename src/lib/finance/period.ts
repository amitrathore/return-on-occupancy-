/**
 * Calendar-aware period handling (methodology §3.2).
 *
 * Periods are half-open: `start` is inclusive, `end` is exclusive, both ISO
 * dates (YYYY-MM-DD). A calendar year is therefore `2025-01-01`..`2026-01-01`.
 * 30-day months are never assumed.
 */

import type { Notice } from "./result";

export interface Period {
  start: string;
  end: string;
}

const MS_PER_DAY = 86_400_000;

function parseIsoDate(value: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number) as [number, number, number];
  const t = Date.UTC(y, m - 1, d);
  const check = new Date(t);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    return null;
  }
  return t;
}

export function isValidPeriod(period: Period): boolean {
  const s = parseIsoDate(period.start);
  const e = parseIsoDate(period.end);
  return s !== null && e !== null && e > s;
}

/** Number of calendar days in the period. Assumes a valid period. */
export function periodDays(period: Period): number {
  const s = parseIsoDate(period.start)!;
  const e = parseIsoDate(period.end)!;
  return Math.round((e - s) / MS_PER_DAY);
}

/** True when the period contains a 29 February. */
export function containsLeapDay(period: Period): boolean {
  const s = parseIsoDate(period.start)!;
  const e = parseIsoDate(period.end)!;
  const startYear = new Date(s).getUTCFullYear();
  const endYear = new Date(e).getUTCFullYear();
  for (let y = startYear; y <= endYear; y++) {
    const isLeap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    if (!isLeap) continue;
    const feb29 = Date.UTC(y, 1, 29);
    if (feb29 >= s && feb29 < e) return true;
  }
  return false;
}

/** Days in the reference year for annualizing this period: 366 if it contains 29 Feb, else 365. */
export function yearDays(period: Period): number {
  return containsLeapDay(period) ? 366 : 365;
}

export interface Annualization {
  days: number;
  yearDays: number;
  /** Multiply period values by this to annualize. 1 for an exact year. */
  factor: number;
  isFullYear: boolean;
  warnings: Notice[];
  assumptions: string[];
}

/** Annualization factor for a valid period, using actual calendar days. */
export function annualization(period: Period): Annualization {
  const days = periodDays(period);
  const yd = yearDays(period);
  const isFullYear = days === yd;
  const factor = isFullYear ? 1 : yd / days;
  const warnings: Notice[] = [];
  const assumptions: string[] = [];
  if (!isFullYear) {
    assumptions.push(
      `Period of ${days} days annualized by ${yd}/${days} using actual calendar days.`,
    );
    warnings.push({
      code: "annualized-period",
      message:
        "This period is not a full year and has been annualized. For seasonal businesses, use trailing twelve months instead.",
    });
  }
  return { days, yearDays: yd, factor, isFullYear, warnings, assumptions };
}
