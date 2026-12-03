import type { VigilEvent } from "@vigil/core";

export interface BirthDate {
  readonly y: number;
  readonly m: number;
  readonly d: number;
}

const MS_PER_DAY = 86_400_000;
const DAYS_PER_WEEK = 7;

const ymd = (nowMs: number, tzOffsetMin: number): BirthDate => {
  const t = new Date(nowMs + tzOffsetMin * 60_000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
};

/** Latest `wh.profile` event that holds a real calendar date. The date is caregiver-entered. */
export function birthDateOf(events: readonly VigilEvent[]): BirthDate | null {
  const p = events
    .filter((e) => e.type === "wh.profile")
    .sort((a, b) => b.recordedAt - a.recordedAt)[0];
  if (!p) return null;
  const { birthY: y, birthM: m, birthD: d } = p.data;
  if (typeof y !== "number" || typeof m !== "number" || typeof d !== "number") return null;
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? { y, m, d } : null;
}

/** Whole days from birth date to today in the device's time zone. Negative means a date in the future. */
export function ageDays(b: BirthDate, nowMs: number, tzOffsetMin: number): number {
  const today = ymd(nowMs, tzOffsetMin);
  return Math.round((Date.UTC(today.y, today.m - 1, today.d) - Date.UTC(b.y, b.m - 1, b.d)) / MS_PER_DAY);
}

export const ageWeeks = (days: number): number => Math.floor(days / DAYS_PER_WEEK);

/**
 * Age band for the fever rule (Q-010: "younger than 3 months"). Three calendar months from the birth date.
 * A date in the future, or none, gives null, so the caller asks the caregiver instead of guessing.
 */
export function ageBand(b: BirthDate | null, nowMs: number, tzOffsetMin: number): "under3m" | "not_under3m" | null {
  if (b === null || ageDays(b, nowMs, tzOffsetMin) < 0) return null;
  const today = ymd(nowMs, tzOffsetMin);
  const third = new Date(Date.UTC(b.y, b.m - 1 + 3, 1));
  const lastDay = new Date(Date.UTC(third.getUTCFullYear(), third.getUTCMonth() + 1, 0)).getUTCDate();
  const limit = Date.UTC(third.getUTCFullYear(), third.getUTCMonth(), Math.min(b.d, lastDay));
  return Date.UTC(today.y, today.m - 1, today.d) < limit ? "under3m" : "not_under3m";
}
