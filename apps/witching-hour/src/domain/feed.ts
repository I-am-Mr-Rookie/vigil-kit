import { compareEvents, type VigilEvent } from "@vigil/core";

const BREAST = new Set(["wh.feed_left", "wh.feed_right"]);
const FEEDS = new Set([...BREAST, "wh.feed_bottle"]);

/** Latest event of the given types in time order (ties by core order). Input must be effective (not voided) events. */
export function latestOf(events: readonly VigilEvent[], types: ReadonlySet<string>): VigilEvent | null {
  let best: VigilEvent | null = null;
  for (const e of events) if (types.has(e.type) && (best === null || compareEvents(best, e) < 0)) best = e;
  return best;
}

export const lastFeed = (events: readonly VigilEvent[]): VigilEvent | null => latestOf(events, FEEDS);

export function lastBreastSide(events: readonly VigilEvent[]): "left" | "right" | null {
  const e = latestOf(events, BREAST);
  return e === null ? null : e.type === "wh.feed_left" ? "left" : "right";
}

/** A breast feed with no later "feed done". */
export function runningFeed(events: readonly VigilEvent[]): VigilEvent | null {
  const start = latestOf(events, BREAST);
  const end = latestOf(events, new Set(["wh.feed_end"]));
  return start !== null && (end === null || compareEvents(start, end) > 0) ? start : null;
}

/** A sleep with no later "woke". */
export function runningSleep(events: readonly VigilEvent[]): VigilEvent | null {
  const start = latestOf(events, new Set(["wh.sleep_start"]));
  const end = latestOf(events, new Set(["wh.sleep_end"]));
  return start !== null && (end === null || compareEvents(start, end) > 0) ? start : null;
}
