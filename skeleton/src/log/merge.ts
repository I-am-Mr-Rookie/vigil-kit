import { stableJson } from "../internal.js";
import { compareEvents, type EventId, type VigilEvent } from "../model/types.js";

export interface MergeResult {
  readonly events: readonly VigilEvent[];
  readonly added: number;
  readonly conflicts: readonly EventId[];
}

/**
 * Set union by id, sorted by `compareEvents`. Commutative, associative and idempotent.
 * Same id with different content: keep the one with the smaller canonical JSON and list the id in `conflicts`.
 * `added` is the number of ids in `b` that are not in `a`.
 */
export function mergeLogs(a: readonly VigilEvent[], b: readonly VigilEvent[]): MergeResult {
  const byId = new Map<string, { e: VigilEvent; json: string }>();
  const conflicts = new Set<EventId>();
  const put = (e: VigilEvent): boolean => {
    const json = stableJson(e);
    const seen = byId.get(e.id);
    if (seen === undefined) {
      byId.set(e.id, { e, json });
      return true;
    }
    if (seen.json !== json) {
      conflicts.add(e.id);
      if (json < seen.json) byId.set(e.id, { e, json });
    }
    return false;
  };
  a.forEach(put);
  let added = 0;
  for (const e of b) if (put(e)) added += 1;
  return {
    events: [...byId.values()].map((x) => x.e).sort(compareEvents),
    added,
    conflicts: [...conflicts].sort(),
  };
}
