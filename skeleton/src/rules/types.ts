import { evaluateRules } from "./engine.js";
import { loadRuleSpecs } from "./load.js";
import type { Duration, EventId, Instant, JsonValue, VigilEvent, WatchId } from "../model/types.js";

export interface Citation {
  readonly sourceId: string;
  readonly sourceName: string;
  readonly locator: string;
  /** Verbatim. */
  readonly quote: string;
  readonly quoteLang: "en" | "bn";
  readonly derivation: string;
  /** ISO date YYYY-MM-DD. */
  readonly accessed: string;
  readonly url: string;
  readonly verified: boolean;
}

export type Severity = "info" | "due" | "urgent";

export interface EventSelector {
  readonly type: string;
  readonly where?: ReadonlyArray<{ field: string; equals: JsonValue }>;
}

export type Param<T> =
  | { readonly kind: "fixed"; readonly value: T }
  | { readonly kind: "caregiver"; readonly key: string };

interface RuleBase {
  readonly id: string;
  readonly enabled: boolean;
  readonly severity: Severity;
  readonly messageKey: string;
  readonly citation: Citation;
}

export type RuleSpec = RuleBase &
  (
    | { kind: "elapsed"; event: EventSelector | readonly EventSelector[]; after: Param<Duration> }
    | { kind: "interval"; event: EventSelector; minGap: Param<Duration> }
    | { kind: "count"; event: EventSelector; window: Duration; op: "gte" | "lte"; n: number }
    | { kind: "threshold"; event: EventSelector; field: string; op: "gte" | "lte" | "eq"; value: number }
    | {
        kind: "checklist";
        event: EventSelector;
        itemIds: readonly string[];
        op: "any" | "all";
        /** Event data field holding the answers. Default "answers". */
        field?: string;
        /** "bool": the field lists checked item ids. "tri": it maps item id to "yes" | "no" | "unsure". Default "bool". */
        answers?: "bool" | "tri";
        /** Tri answers that count as a hit. Default ["yes"]. */
        match?: readonly ("yes" | "unsure")[];
      }
    | {
        kind: "phase";
        anchor: EventSelector;
        phases: ReadonlyArray<{ id: string; from: Duration; to: Duration | null; alertSeverity?: Severity }>;
      }
  );

export interface CaregiverParams {
  readonly [key: string]: number | undefined;
}

export type RuleLoadError =
  | { code: "missing_citation_field"; ruleId: string; field: keyof Citation }
  | { code: "unverified_citation"; ruleId: string }
  | { code: "duplicate_id"; ruleId: string }
  | { code: "unknown_kind"; ruleId: string }
  | { code: "unknown_message_key"; ruleId: string; key: string };

export interface LoadedRules {
  readonly _brand: "LoadedRules";
  readonly all: readonly RuleSpec[];
}

export type AlertState = "open" | "acknowledged" | "resolved";

export interface Alert {
  /** `${ruleId}|${watchId}|${episodeKey}`, deterministic. */
  readonly id: string;
  readonly ruleId: string;
  readonly watchId: WatchId;
  readonly severity: Severity;
  readonly messageKey: string;
  readonly citation: Citation;
  readonly state: AlertState;
  readonly firedAt: Instant;
  readonly resolvedAt: Instant | null;
  readonly acknowledgedBy: string | null;
  readonly acknowledgedAt: Instant | null;
  readonly cause: readonly EventId[];
}

export interface PhaseState {
  readonly ruleId: string;
  readonly phaseId: string | null;
  readonly anchorEventId: EventId | null;
  readonly sinceAnchor: Duration | null;
  readonly phaseStartedAt: Instant | null;
  readonly phaseEndsAt: Instant | null;
}

export interface EvalResult {
  readonly alerts: readonly Alert[];
  readonly phases: readonly PhaseState[];
  readonly needsInput: readonly { ruleId: string; key: string }[];
}

export function loadRules(
  _specs: readonly RuleSpec[],
  _ctx: { catalogKeys: ReadonlySet<string>; allowUnverified?: false },
): { ok: true; rules: LoadedRules } | { ok: false; errors: readonly RuleLoadError[] } {
  return loadRuleSpecs(_specs, _ctx.catalogKeys);
}

/** Pure. Order: severity desc, firedAt desc, id. */
export function evaluate(_input: {
  rules: LoadedRules;
  events: readonly VigilEvent[];
  watchId: WatchId;
  now: Instant;
  caregiverParams: CaregiverParams;
}): EvalResult {
  return evaluateRules(_input);
}
