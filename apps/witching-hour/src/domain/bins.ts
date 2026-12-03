import { MS_PER_HOUR, MS_PER_MINUTE, type VigilEvent } from "@vigil/core";

export const BIN_COUNT = 7;
const BIN_MS = 24 * MS_PER_HOUR;

export interface DayBin {
  /** 0 is the last 24 hours before `now`, 1 the 24 hours before that, and so on. */
  readonly daysAgo: number;
  readonly cryCount: number;
  readonly cryMin: number;
  readonly sleepMin: number;
}

/** Overlap of [a, b) with bin `i` counted back from `now`, in ms. */
function overlap(a: number, b: number, now: number, i: number): number {
  const hi = now - i * BIN_MS;
  return Math.max(0, Math.min(b, hi) - Math.max(a, hi - BIN_MS));
}

/**
 * Pairs `start` and `end` events in time order. An open start runs to `now`. A second start while one is open is ignored.
 * An end with no open start is ignored. Pure; counts only what the caregiver logged.
 */
export function spans(events: readonly VigilEvent[], start: string, end: string, now: number): ReadonlyArray<readonly [number, number]> {
  const sorted = events.filter((e) => e.type === start || e.type === end).slice().sort((x, y) => x.occurredAt - y.occurredAt);
  const out: Array<readonly [number, number]> = [];
  let open: number | null = null;
  for (const e of sorted) {
    if (e.type === start) open ??= e.occurredAt;
    else if (open !== null) {
      out.push([open, e.occurredAt]);
      open = null;
    }
  }
  if (open !== null && open < now) out.push([open, now]);
  return out;
}

/** Seven 24-hour bins ending at `now`: crying starts, crying minutes, sleep minutes (clipped to the bin). Own log only. */
export function dayBins(events: readonly VigilEvent[], now: number): readonly DayBin[] {
  const cry = spans(events, "wh.cry_start", "wh.cry_end", now);
  const sleep = spans(events, "wh.sleep_start", "wh.sleep_end", now);
  const starts = events.filter((e) => e.type === "wh.cry_start");
  return Array.from({ length: BIN_COUNT }, (_, i) => {
    const hi = now - i * BIN_MS;
    const sum = (s: ReadonlyArray<readonly [number, number]>): number =>
      Math.round(s.reduce((n, [a, b]) => n + overlap(a, b, now, i), 0) / MS_PER_MINUTE);
    return {
      daysAgo: i,
      // Same half-open bins as the minute overlap, [hi - day, hi), except the newest bin also holds `now` itself.
      // Found by P-WH-5 on CI: a start exactly 7 days back fell in no bin (shrunk counterexample cry_start at 0).
      cryCount: starts.filter((e) => e.occurredAt >= hi - BIN_MS && (i === 0 ? e.occurredAt <= hi : e.occurredAt < hi)).length,
      cryMin: sum(cry),
      sleepMin: sum(sleep),
    };
  });
}
