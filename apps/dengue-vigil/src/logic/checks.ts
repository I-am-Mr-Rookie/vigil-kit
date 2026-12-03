// Warning-sign check data (UI v2 U2-R31.6, design 3, P-U2-8). Pure.
// `answers` keeps its meaning (every item answered Yes or Not sure), `unsure` is the Not sure subset, `no` lists the
// items answered No, and `complete` is true only for a check saved through Save with every item answered.
// Only a complete check resets the ring and updates "Last check" (dengue-vigil R4.3). Incomplete checks stay in the
// log and on the clinic card with their answers and times.
import { effectiveEvents, type Instant, type VigilEvent } from "@vigil/core";

export type SignAnswer = "yes" | "no" | "unsure";

export type SignCheckData = {
  readonly answers: string[];
  readonly unsure: string[];
  readonly no: string[];
  readonly complete: boolean;
};

/**
 * The `sign_check` data for a set of answers. `via: "save"` is the Save button; `via: "tap"` is a Yes or Not sure that
 * saves at once on its way to Go to hospital now, which is never complete. Ids outside `enabledIds` are dropped.
 */
export function signCheckData(given: Readonly<Record<string, SignAnswer>>, enabledIds: readonly string[], via: "save" | "tap"): SignCheckData {
  const answers: string[] = [];
  const unsure: string[] = [];
  const no: string[] = [];
  for (const id of enabledIds) {
    const a = given[id];
    if (a === "yes" || a === "unsure") answers.push(id);
    if (a === "unsure") unsure.push(id);
    if (a === "no") no.push(id);
  }
  const all = enabledIds.every((id) => given[id] !== undefined);
  return { answers, unsure, no, complete: via === "save" && all };
}

const list = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : []);

/**
 * Whether a `sign_check` event is a Complete_Check. Legacy events (before UI v2, no `complete` field) count as complete
 * only when nothing was flagged: a legacy check with a flagged item was an interrupted path to Go to hospital now.
 */
export function isCompleteCheck(e: VigilEvent): boolean {
  if (e.type !== "sign_check") return false;
  const c = e.data["complete"];
  if (c === undefined) return list(e.data["answers"]).length === 0;
  return c === true;
}

/** The latest unvoided Complete_Check at or before `now`, or null. */
export function lastCompleteCheck(events: readonly VigilEvent[], now?: Instant): VigilEvent | null {
  const done = effectiveEvents(events).filter((e) => isCompleteCheck(e) && (now === undefined || e.occurredAt <= now));
  return done[done.length - 1] ?? null;
}
