import { stableJson } from "../internal.js";
import { asDuration, compareEvents, type Duration, type Instant, type JsonValue, type VigilEvent } from "../model/types.js";
import type { EventSelector } from "../rules/types.js";

export interface Projection {
  lastOf(sel: EventSelector): VigilEvent | null;
  /** Events in (now - window, now]. */
  countIn(sel: EventSelector, window: Duration): number;
  sinceLast(sel: EventSelector): Duration | null;
  sumField(sel: EventSelector, field: string, window: Duration): number;
}
function matches(e: VigilEvent, sel: EventSelector): boolean {
  if (e.type !== sel.type) return false;
  return (sel.where ?? []).every((w) => stableJson(e.data[w.field] ?? null) === stableJson(w.equals as JsonValue));
}

/**
 * Pure and order independent: the input is sorted first (P-SK-1).
 * An event with `occurredAt > now` counts as occurring at `now` (future-skew clamp); stored data is unchanged.
 * shortcut: each query scans all events; fine for the 5,000-event budget, index by type if that grows.
 */
export function projectionAt(_effective: readonly VigilEvent[], _now: Instant): Projection {
  const sorted = [..._effective].sort(compareEvents);
  const at = (e: VigilEvent): number => Math.min(e.occurredAt, _now);
  const lastOf = (sel: EventSelector): VigilEvent | null => {
    for (let i = sorted.length - 1; i >= 0; i--) {
      const e = sorted[i];
      if (e !== undefined && matches(e, sel)) return e;
    }
    return null;
  };
  const inWindow = (sel: EventSelector, window: Duration): VigilEvent[] =>
    sorted.filter((e) => matches(e, sel) && at(e) > _now - window && at(e) <= _now);
  return {
    lastOf,
    countIn: (sel, window) => inWindow(sel, window).length,
    sinceLast: (sel) => {
      const e = lastOf(sel);
      return e === null ? null : asDuration(_now - at(e));
    },
    sumField: (sel, field, window) =>
      inWindow(sel, window).reduce((sum, e) => {
        const v = e.data[field];
        return typeof v === "number" ? sum + v : sum;
      }, 0),
  };
}
