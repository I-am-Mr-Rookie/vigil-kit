import { notImplemented } from "../internal.js";
import type { Translate } from "../i18n/catalog.js";
import type { MedicinePlan } from "../dose/guard.js";
import type { Instant, VigilEvent, WatchId } from "../model/types.js";
import type { Alert, CaregiverParams, LoadedRules, PhaseState } from "../rules/types.js";
import type { Formatter } from "../time/format.js";

export interface HandoffSummary {
  readonly watchId: WatchId;
  readonly asOf: Instant;
  readonly periodStart: Instant;
  readonly periodEnd: Instant;
  readonly lastByType: ReadonlyArray<{ type: string; event: VigilEvent }>;
  readonly counts: ReadonlyArray<{ type: string; count: number }>;
  readonly plans: ReadonlyArray<{ plan: MedicinePlan; lastDose: VigilEvent | null; nextAllowedAt: Instant | null }>;
  readonly overrides: readonly VigilEvent[];
  /** Every open or acknowledged alert, regardless of period. */
  readonly alerts: readonly Alert[];
  readonly phases: readonly PhaseState[];
}
export function buildHandoff(_input: {
  rules: LoadedRules;
  events: readonly VigilEvent[];
  watchId: WatchId;
  now: Instant;
  caregiverParams: CaregiverParams;
  periodStart?: Instant;
}): HandoffSummary {
  return notImplemented("buildHandoff");
}
export function renderHandoffText(
  _s: HandoffSummary,
  _fmt: Formatter,
  _t: Translate,
  _opts: { tzOffsetMin: number },
): string {
  return notImplemented("renderHandoffText");
}
