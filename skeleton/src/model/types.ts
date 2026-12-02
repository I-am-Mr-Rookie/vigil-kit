/** Milliseconds since Unix epoch, UTC. Integer. */
export type Instant = number & { readonly __brand: "Instant" };
/** Milliseconds, integer >= 0. */
export type Duration = number & { readonly __brand: "Duration" };
export type WatchId = string & { readonly __brand: "WatchId" };
export type EventId = string & { readonly __brand: "EventId" };

export const asInstant = (ms: number): Instant => ms as Instant;
export const asDuration = (ms: number): Duration => ms as Duration;
export const asWatchId = (s: string): WatchId => s as WatchId;
export const asEventId = (s: string): EventId => s as EventId;

export interface Watch {
  readonly id: WatchId;
  readonly label: string;
  readonly createdAt: Instant;
  readonly isDemo: boolean;
}

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | readonly JsonValue[]
  | { readonly [k: string]: JsonValue };
export type EventData = { readonly [key: string]: JsonValue };

/** Immutable. Stored exactly as recorded. */
export interface VigilEvent {
  readonly id: EventId;
  readonly watchId: WatchId;
  /** App types, or a reserved "core." type. */
  readonly type: string;
  readonly occurredAt: Instant;
  readonly recordedAt: Instant;
  /** Recording device offset from UTC, minutes. */
  readonly tzOffsetMin: number;
  readonly caregiver: string;
  readonly data: EventData;
}

/** Reserved core event types. Apps never define types that start with "core.". */
export type CoreEventType = "core.void" | "core.ack" | "core.handoff" | "core.plan" | "core.dose";

/** Total order: occurredAt, then recordedAt, then id (string compare). */
export function compareEvents(a: VigilEvent, b: VigilEvent): number {
  if (a.occurredAt !== b.occurredAt) return a.occurredAt - b.occurredAt;
  if (a.recordedAt !== b.recordedAt) return a.recordedAt - b.recordedAt;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}
