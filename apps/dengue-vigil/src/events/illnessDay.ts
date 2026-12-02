// Illness_Day: elapsed time only (P-DV-1). Never reads a time zone or calendar date.
import { asInstant, type Instant } from "@vigil/core";
import { MS_PER_DAY } from "../data/constants.js";

/** floor((now - start) / 24 h) + 1. Null before the start. */
export function illnessDay(startAt: Instant, now: Instant): number | null {
  return now < startAt ? null : Math.floor((now - startAt) / MS_PER_DAY) + 1;
}

/** Elapsed-time span of one illness day (day 1 starts at `startAt`). */
export function dayWindow(startAt: Instant, day: number): { from: Instant; to: Instant } {
  return { from: asInstant(startAt + (day - 1) * MS_PER_DAY), to: asInstant(startAt + day * MS_PER_DAY) };
}
