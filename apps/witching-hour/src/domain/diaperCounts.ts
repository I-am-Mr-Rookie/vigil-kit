import { MS_PER_HOUR, type VigilEvent } from "@vigil/core";

/** Wet and dirty diapers logged in the 24 hours before `now` (own log only, no target). Input must be effective events. */
export function diaperCounts(events: readonly VigilEvent[], now: number): { wet: number; dirty: number } {
  const from = now - 24 * MS_PER_HOUR;
  const n = (type: string): number => events.filter((e) => e.type === type && e.occurredAt > from && e.occurredAt <= now).length;
  return { wet: n("wh.diaper_wet"), dirty: n("wh.diaper_dirty") };
}
