import { DOSE_WINDOW_MS, MS_PER_MINUTE } from "../constants.js";
import { effectiveEvents } from "../log/eventLog.js";
import {
  asDuration,
  asInstant,
  compareEvents,
  type Duration,
  type EventId,
  type Instant,
  type JsonValue,
  type VigilEvent,
} from "../model/types.js";

/** Data of a "core.plan" event. Values come from the caregiver; no defaults exist. */
export interface MedicinePlanData {
  readonly planId: string;
  readonly name: string;
  readonly minGapMin: number;
  readonly maxPer24h: number;
  readonly archived?: boolean;
}
export interface MedicinePlan {
  readonly planId: string;
  readonly name: string;
  readonly minGap: Duration;
  readonly maxPer24h: number;
  readonly archived: boolean;
}
export interface DoseCheck {
  readonly allowed: boolean;
  readonly reasons: ReadonlyArray<"too_soon" | "max_in_24h">;
  readonly lastDose: VigilEvent | null;
  readonly nextAllowedAt: Instant | null;
  readonly conflictingDoses: readonly VigilEvent[];
}
export interface DoseViolation {
  readonly dose: VigilEvent;
  readonly kind: "too_soon" | "max_in_24h";
  readonly against: readonly EventId[];
}

const isCount = (v: JsonValue | undefined): v is number => typeof v === "number" && Number.isInteger(v) && v >= 1;

/** Latest non-voided "core.plan" per planId wins. Entries with invalid data are ignored (no defaults exist). */
export function plansOf(events: readonly VigilEvent[]): readonly MedicinePlan[] {
  const latest = new Map<string, VigilEvent>();
  for (const e of effectiveEvents(events)) {
    const id = e.type === "core.plan" ? e.data["planId"] : undefined;
    if (typeof id === "string") latest.set(id, e);
  }
  const out: MedicinePlan[] = [];
  for (const [planId, e] of [...latest].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
    const { name, minGapMin, maxPer24h, archived } = e.data;
    if (typeof name !== "string" || name.trim() === "" || !isCount(minGapMin) || !isCount(maxPer24h)) continue;
    out.push({ planId, name, minGap: asDuration(minGapMin * MS_PER_MINUTE), maxPer24h, archived: archived === true });
  }
  return out;
}

const dosesOf = (plan: MedicinePlan, events: readonly VigilEvent[]): VigilEvent[] =>
  effectiveEvents(events).filter((e) => e.type === "core.dose" && e.data["planId"] === plan.planId);

/** True when adding a dose at `t` to `doses` would break the plan. Reasons are listed in a fixed order. */
function reasonsAt(plan: MedicinePlan, doses: readonly VigilEvent[], t: number): Array<"too_soon" | "max_in_24h"> {
  const out: Array<"too_soon" | "max_in_24h"> = [];
  if (doses.some((d) => Math.abs(t - d.occurredAt) < plan.minGap)) out.push("too_soon");
  const inWindow = (s: number): number => doses.filter((d) => d.occurredAt > s - DOSE_WINDOW_MS && d.occurredAt <= s).length;
  // Every 24 h window that contains t, with t added, must hold at most the max.
  const ends = [t, ...doses.map((d) => d.occurredAt).filter((a) => a >= t && a < t + DOSE_WINDOW_MS)];
  if (ends.some((s) => inWindow(s) + 1 > plan.maxPer24h)) out.push("max_in_24h");
  return out;
}

/** Pure. Counts doses from every caregiver and every merged bundle. */
export function checkDose(input: { plan: MedicinePlan; events: readonly VigilEvent[]; proposedAt: Instant }): DoseCheck {
  const { plan, proposedAt: p } = input;
  const doses = dosesOf(plan, input.events);
  const reasons = reasonsAt(plan, doses, p);
  const allowed = reasons.length === 0;
  const lastDose = doses.filter((d) => d.occurredAt <= p).at(-1) ?? null;
  let nextAllowedAt: Instant | null = null;
  if (!allowed) {
    // Release points of every forbidden zone: a dose's gap ends, or a dose leaves the 24 h window.
    const cands = doses.flatMap((d) => [d.occurredAt + plan.minGap, d.occurredAt + DOSE_WINDOW_MS]).filter((t) => t > p);
    const t = cands.sort((a, b) => a - b).find((c) => reasonsAt(plan, doses, c).length === 0);
    nextAllowedAt = t === undefined ? null : asInstant(t);
  }
  const conflictingDoses = doses.filter(
    (d) =>
      Math.abs(p - d.occurredAt) < plan.minGap ||
      (reasons.includes("max_in_24h") && Math.abs(p - d.occurredAt) < DOSE_WINDOW_MS),
  );
  return { allowed, reasons, lastDose, nextAllowedAt, conflictingDoses };
}

const hasOverride = (d: VigilEvent): boolean => typeof d.data["override"] === "object" && d.data["override"] !== null;

/**
 * Doses already in the log that break the plan without an override (after merges).
 * A dose is judged against the doses before it in the total event order; the later one of a clashing pair is reported.
 */
export function doseViolations(plan: MedicinePlan, events: readonly VigilEvent[]): readonly DoseViolation[] {
  const doses = dosesOf(plan, events).sort(compareEvents);
  const out: DoseViolation[] = [];
  doses.forEach((d, i) => {
    if (hasOverride(d)) return;
    const before = doses.slice(0, i);
    const close = before.filter((x) => d.occurredAt - x.occurredAt < plan.minGap);
    if (close.length > 0) out.push({ dose: d, kind: "too_soon", against: close.map((x) => x.id) });
    const win = before.filter((x) => x.occurredAt > d.occurredAt - DOSE_WINDOW_MS);
    if (win.length + 1 > plan.maxPer24h) out.push({ dose: d, kind: "max_in_24h", against: win.map((x) => x.id) });
  });
  return out;
}
