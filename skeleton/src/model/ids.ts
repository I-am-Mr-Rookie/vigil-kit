import type { Clock } from "../time/clock.js";
import { asEventId, asWatchId, type EventId, type WatchId } from "./types.js";

export interface IdSource {
  nextEventId(): EventId;
  nextWatchId(): WatchId;
}
export interface CounterStore {
  next(): number;
}
/** Production ids: deviceId + clock + monotonic counter. Unique across phones without coordination. */
export function deviceIdSource(_deviceId: string, _clock: Clock, _counter: CounterStore): IdSource {
  const make = (kind: string): string => `${_deviceId}-${kind}${String(_clock.now())}-${String(_counter.next())}`;
  return {
    nextEventId: () => asEventId(make("e")),
    nextWatchId: () => asWatchId(make("w")),
  };
}
/** Deterministic ids for tests. */
export function seededIdSource(_seed: string): IdSource {
  let n = 0;
  const make = (kind: string): string => `${_seed}-${kind}${String(n++)}`;
  return {
    nextEventId: () => asEventId(make("e")),
    nextWatchId: () => asWatchId(make("w")),
  };
}
