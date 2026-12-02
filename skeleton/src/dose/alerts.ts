import { MS_PER_MINUTE } from "../constants.js";
import { doseViolations, plansOf } from "./guard.js";
import { asInstant, type Instant, type VigilEvent, type WatchId } from "../model/types.js";
import type { Alert, Citation } from "../rules/types.js";

/** Reserved rule id of alerts the core raises for doses that break a caregiver plan (R5.6). */
export const DOSE_RULE_ID = "core.dose.violation";

/**
 * Core-owned urgent alerts for doses already in the log that break their plan. Pure.
 * The citation is the plan as the caregiver entered it; it is generated, never hand-written (design 3.4a).
 */
export function doseAlerts(input: {
  events: readonly VigilEvent[];
  watchId: WatchId;
  now: Instant;
  acks: ReadonlyMap<string, VigilEvent>;
}): Alert[] {
  const out: Alert[] = [];
  for (const plan of plansOf(input.events)) {
    const planEvent = input.events.filter((e) => e.type === "core.plan" && e.data["planId"] === plan.planId).at(-1);
    const accessed = new Date(planEvent?.occurredAt ?? 0).toISOString().split("T")[0] ?? "";
    const citation: Citation = {
      sourceId: "caregiver-plan",
      sourceName: "core.dose.source",
      locator: plan.name,
      quote: `${plan.name}: minGapMin ${String(plan.minGap / MS_PER_MINUTE)}, maxPer24h ${String(plan.maxPer24h)}`,
      quoteLang: "en",
      derivation: "core.dose.derivation",
      accessed,
      url: "#caregiver-plan",
      verified: true,
    };
    for (const v of doseViolations(plan, input.events)) {
      const id = `${DOSE_RULE_ID}|${input.watchId}|${v.dose.id}:${v.kind}`;
      const ack = input.acks.get(id);
      out.push({
        id,
        ruleId: DOSE_RULE_ID,
        watchId: input.watchId,
        severity: "urgent",
        messageKey: DOSE_RULE_ID,
        citation,
        state: ack === undefined ? "open" : "acknowledged",
        firedAt: asInstant(Math.min(v.dose.occurredAt, input.now)),
        resolvedAt: null,
        acknowledgedBy: ack?.caregiver ?? null,
        acknowledgedAt: ack === undefined ? null : asInstant(ack.occurredAt),
        cause: [v.dose.id, ...v.against],
      });
    }
  }
  return out;
}
