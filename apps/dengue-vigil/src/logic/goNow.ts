// Go_Now reasons (design 3.4, P-DV-4, P-DV-8). Pure. Lists every urgent Alert that is open or acknowledged,
// every flagged answer of the latest sign_check, and any blood flag on a vomit in the last 24 h.
import { effectiveEvents, type Citation, type Instant, type WatchSnapshot } from "@vigil/core";
import { CITATIONS } from "../data/citations.js";
import { hours } from "../data/constants.js";

export interface GoNowReason {
  readonly kind: "alert" | "sign" | "blood";
  /** Alert id, sign item id, or event id. */
  readonly ref: string;
  /** Message or catalog key to show. */
  readonly key: string;
  readonly citation: Citation | null;
  readonly at: Instant;
}

const generic = CITATIONS["Q-003"] ?? null;

/** Item ids the caregiver flagged (yes or not sure) in the latest sign_check. */
export function flaggedSigns(events: WatchSnapshot["events"]): { ids: readonly string[]; unsure: readonly string[]; at: Instant } | null {
  const checks = effectiveEvents(events).filter((e) => e.type === "sign_check");
  const last = checks[checks.length - 1];
  if (!last) return null;
  const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  return { ids: list(last.data["answers"]), unsure: list(last.data["unsure"]), at: last.occurredAt };
}

export function goNowReasons(snap: WatchSnapshot): readonly GoNowReason[] {
  const out: GoNowReason[] = [];
  for (const a of snap.eval.alerts) {
    if (a.severity === "urgent" && a.state !== "resolved") out.push({ kind: "alert", ref: a.id, key: a.messageKey, citation: a.citation, at: a.firedAt });
  }
  const signs = flaggedSigns(snap.events);
  if (signs) for (const id of signs.ids) out.push({ kind: "sign", ref: id, key: `sign.${id}`, citation: generic, at: signs.at });
  for (const e of effectiveEvents(snap.events)) {
    if (e.type === "vomit" && e.data["blood"] === true && e.occurredAt <= snap.now && snap.now - e.occurredAt <= hours(24)) {
      out.push({ kind: "blood", ref: e.id, key: "dv.go.blood", citation: generic, at: e.occurredAt });
    }
  }
  return out;
}
