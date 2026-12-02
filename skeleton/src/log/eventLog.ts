import { VOID_TARGET_FIELD } from "../internal.js";
import type { DoseCheck } from "../dose/guard.js";
import { compareEvents, type EventData, type Instant, type JsonValue, type VigilEvent, type WatchId } from "../model/types.js";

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

/**
 * Sorted, with voided events and "core.void" events removed.
 * A void applies whenever it is in the set, whatever the arrival order, so a void that arrives before
 * its target still hides it (P-SK-10). A void of a void has no effect: voids are not themselves voidable.
 */
export function effectiveEvents(_all: readonly VigilEvent[]): readonly VigilEvent[] {
  const voided = new Set<string>();
  for (const e of _all) {
    if (e.type !== "core.void") continue;
    const target = e.data[VOID_TARGET_FIELD];
    if (typeof target === "string") voided.add(target);
  }
  return _all.filter((e) => e.type !== "core.void" && !voided.has(e.id)).sort(compareEvents);
}

const invalid = (field: string, messageKey: string): LogResult<EventData> => ({
  ok: false,
  error: { code: "invalid", field, messageKey },
});

const isInt = (v: JsonValue | undefined): v is number => typeof v === "number" && Number.isInteger(v);

function checkField(f: FieldDef, v: JsonValue | undefined): string | null {
  if (v === undefined) return "required" in f && f.required ? "log.invalid.required" : null;
  switch (f.kind) {
    case "choice":
      return typeof v === "string" && f.options.includes(v) ? null : "log.invalid.choice";
    case "count":
      return isInt(v) && v >= f.min && v <= f.max ? null : "log.invalid.range";
    case "value":
      return typeof v === "number" && Number.isFinite(v) && v >= f.min && v <= f.max ? null : "log.invalid.range";
    case "flag":
      return typeof v === "boolean" ? null : "log.invalid.flag";
    case "checklist":
      return Array.isArray(v) &&
        v.every((x) => typeof x === "string" && f.itemIds.includes(x)) &&
        new Set(v).size === v.length
        ? null
        : "log.invalid.checklist";
  }
}

/** Checks `data` against the field definitions. Unknown keys are rejected. Pure. */
export function validateEvent(_def: EventTypeDef, _data: EventData): LogResult<EventData> {
  const known = new Set(_def.fields.map((f) => f.name));
  for (const key of Object.keys(_data)) {
    if (!known.has(key)) return invalid(key, "log.invalid.unknown_field");
  }
  for (const f of _def.fields) {
    const problem = checkField(f, _data[f.name]);
    if (problem !== null) return invalid(f.name, problem);
  }
  return { ok: true, value: _data };
}
