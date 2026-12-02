import { notImplemented } from "../internal.js";
import type { DoseCheck } from "../dose/guard.js";
import type { EventData, Instant, VigilEvent, WatchId } from "../model/types.js";

export type FieldDef =
  | { name: string; kind: "choice"; options: readonly string[]; labelKey: string; required: boolean }
  | { name: string; kind: "count"; min: number; max: number; labelKey: string; required: boolean }
  | { name: string; kind: "value"; min: number; max: number; unitKey: string; labelKey: string; required: boolean }
  | { name: string; kind: "flag"; labelKey: string }
  | { name: string; kind: "checklist"; itemIds: readonly string[]; labelKey: string };

export interface EventTypeDef {
  readonly type: string;
  readonly labelKey: string;
  readonly iconId: string;
  readonly fields: readonly FieldDef[];
  /** true: one tap logs it with no sheet. */
  readonly quickLog: boolean;
  readonly singleton?: boolean;
}

export type LogError =
  | { code: "future"; maxAllowed: Instant }
  | { code: "invalid"; field: string; messageKey: string }
  | { code: "unknown_type"; type: string }
  | { code: "unknown_watch" }
  | { code: "reserved_type" }
  | { code: "dose_blocked"; check: DoseCheck }
  | { code: "storage"; message: string };

export type LogResult<T> = { ok: true; value: T } | { ok: false; error: LogError };

export interface NewEvent {
  readonly watchId: WatchId;
  readonly type: string;
  readonly occurredAt?: Instant;
  readonly data: EventData;
}

/** Sorted, with voided events and "core.void" events removed. */
export function effectiveEvents(_all: readonly VigilEvent[]): readonly VigilEvent[] {
  return notImplemented("effectiveEvents");
}
export function validateEvent(_def: EventTypeDef, _data: EventData): LogResult<EventData> {
  return notImplemented("validateEvent");
}
