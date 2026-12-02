import { notImplemented } from "../internal.js";
import type { Clock } from "../time/clock.js";
import type { EventId, WatchId } from "./types.js";

export interface IdSource {
  nextEventId(): EventId;
  nextWatchId(): WatchId;
}
export interface CounterStore {
  next(): number;
}
/** Production ids: deviceId + monotonic counter + clock. */
export function deviceIdSource(_deviceId: string, _clock: Clock, _counter: CounterStore): IdSource {
  return notImplemented("deviceIdSource");
}
/** Deterministic ids for tests. */
export function seededIdSource(_seed: string): IdSource {
  return notImplemented("seededIdSource");
}
