import { notImplemented } from "../internal.js";
import type { Duration, EventId, Instant, VigilEvent } from "../model/types.js";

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

/** Pure. Counts doses from every caregiver and every merged bundle. */
export function checkDose(_input: {
  plan: MedicinePlan;
  events: readonly VigilEvent[];
  proposedAt: Instant;
}): DoseCheck {
  return notImplemented("checkDose");
}
export function doseViolations(_plan: MedicinePlan, _events: readonly VigilEvent[]): readonly DoseViolation[] {
  return notImplemented("doseViolations");
}
export function plansOf(_events: readonly VigilEvent[]): readonly MedicinePlan[] {
  return notImplemented("plansOf");
}
