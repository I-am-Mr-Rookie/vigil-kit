import { notImplemented } from "../internal.js";
import type { Duration, Instant, VigilEvent } from "../model/types.js";
import type { EventSelector } from "../rules/types.js";

export interface Projection {
  lastOf(sel: EventSelector): VigilEvent | null;
  /** Events in (now - window, now]. */
  countIn(sel: EventSelector, window: Duration): number;
  sinceLast(sel: EventSelector): Duration | null;
  sumField(sel: EventSelector, field: string, window: Duration): number;
}
export function projectionAt(_effective: readonly VigilEvent[], _now: Instant): Projection {
  return notImplemented("projectionAt");
}
