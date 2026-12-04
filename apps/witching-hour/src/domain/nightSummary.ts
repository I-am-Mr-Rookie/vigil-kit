import { MS_PER_MINUTE, type VigilEvent } from "@vigil/core";
import { spans } from "./bins.js";
import { windowStart } from "./dial.js";

const FEED = new Set(["wh.feed_left", "wh.feed_right", "wh.feed_bottle"]);
const DIAPER = new Set(["wh.diaper_wet", "wh.diaper_dirty"]);

export interface NightSummary {
  readonly feeds: number;
  readonly diapers: number;
  /** Minutes asleep since the last 8 pm, a running sleep counted up to now. */
  readonly sleepMin: number;
  /** Epoch ms of the last 8 pm. */
  readonly from: number;
}

/** Counts from the caregiver's own log since the last 8 pm. No target, no norm. */
export function nightSummary(events: readonly VigilEvent[], now: number, tzOffsetMin: number): NightSummary {
  const from = windowStart(now, tzOffsetMin);
  const inWin = (t: number): boolean => t >= from && t <= now;
  // A feed is counted at its start; `feed_end` is not a feed.
  const feeds = events.filter((e) => FEED.has(e.type) && inWin(e.occurredAt)).length;
  const diapers = events.filter((e) => DIAPER.has(e.type) && inWin(e.occurredAt)).length;
  const ms = spans(events, "wh.sleep_start", "wh.sleep_end", now).reduce((n, [a, b]) => n + Math.max(0, Math.min(b, now) - Math.max(a, from)), 0);
  return { feeds, diapers, sleepMin: Math.floor(ms / MS_PER_MINUTE), from };
}
