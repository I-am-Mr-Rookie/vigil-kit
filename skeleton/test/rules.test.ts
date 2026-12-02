import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  asDuration,
  asEventId,
  asInstant,
  evaluate,
  loadRules,
  MS_PER_MINUTE,
  type Citation,
  type RuleSpec,
  type VigilEvent,
} from "../src/index.js";
import { arbEvents, arbInstant, arbRuleSpec, arbTypeIds, fcRuns, TEST_WATCH } from "../testing/index.js";

const citation: Citation = {
  sourceId: "s", sourceName: "n", locator: "l", quote: "q", quoteLang: "en", derivation: "d", accessed: "2026-01-01", url: "u", verified: true,
};
const base = { enabled: true, severity: "due", messageKey: "m", citation } as const;
const ev = (id: string, type: string, at: number, data: VigilEvent["data"] = {}, caregiver = "c0"): VigilEvent => ({
  id: asEventId(id), watchId: TEST_WATCH, type, occurredAt: asInstant(at), recordedAt: asInstant(at), tzOffsetMin: 0, caregiver, data,
});
const load = (...specs: RuleSpec[]) => {
  const r = loadRules(specs, { catalogKeys: new Set(["m"]) });
  if (!r.ok) throw new Error(JSON.stringify(r.errors));
  return r.rules;
};
const run = (rules: ReturnType<typeof load>, events: VigilEvent[], now: number, caregiverParams = {}) =>
  evaluate({ rules, events, watchId: TEST_WATCH, now: asInstant(now), caregiverParams });

const SEC = 1000;
const elapsed = (after: number): Extract<RuleSpec, { kind: "elapsed" }> => ({
  ...base, id: "r", kind: "elapsed", event: { type: "t0" }, after: { kind: "fixed", value: asDuration(after) },
});

describe("loadRules (SK-20, P-SK-15)", () => {
  const fields = ["sourceId", "sourceName", "locator", "quote", "derivation", "accessed", "url", "quoteLang"] as const;
  it("rejects any empty citation field and names it", () => {
    fc.assert(
      fc.property(arbRuleSpec("elapsed"), fc.constantFrom(...fields), fc.constantFrom("", "  "), (spec, field, bad) => {
        const r = loadRules([{ ...spec, citation: { ...spec.citation, [field]: bad } }], { catalogKeys: new Set([spec.messageKey]) });
        expect(r).toEqual({ ok: false, errors: [{ code: "missing_citation_field", ruleId: spec.id, field }] });
      }),
      { numRuns: fcRuns() },
    );
  });
  it("rejects unverified, duplicate ids, unknown kind and unknown message key", () => {
    const keys = { catalogKeys: new Set(["m"]) };
    const unverified = loadRules([{ ...elapsed(SEC), citation: { ...citation, verified: false } }], keys);
    expect(unverified).toEqual({ ok: false, errors: [{ code: "unverified_citation", ruleId: "r" }] });
    const dup = loadRules([elapsed(SEC), elapsed(SEC)], keys);
    expect(dup).toEqual({ ok: false, errors: [{ code: "duplicate_id", ruleId: "r" }] });
    const kind = loadRules([{ ...elapsed(SEC), kind: "nope" } as never], keys);
    expect(kind.ok ? [] : kind.errors.map((e) => e.code)).toEqual(["unknown_kind"]);
    const key = loadRules([{ ...elapsed(SEC), messageKey: "zz" }], keys);
    expect(key).toEqual({ ok: false, errors: [{ code: "unknown_message_key", ruleId: "r", key: "zz" }] });
  });
});

describe("rule kinds (SK-21, SK-22)", () => {
  it("elapsed: fires after the delay, resolves at the next event, and a next event at the fire time gives no episode", () => {
    const rules = load(elapsed(10 * SEC));
    expect(run(rules, [ev("a", "t0", 0)], 9 * SEC).alerts).toEqual([]);
    const open = run(rules, [ev("a", "t0", 0)], 10 * SEC).alerts;
    expect(open.map((a) => [a.id, a.state, a.firedAt])).toEqual([["r|w0|a", "open", 10 * SEC]]);
    const done = run(rules, [ev("a", "t0", 0), ev("b", "t0", 30 * SEC)], 40 * SEC).alerts;
    expect(done.map((a) => [a.id, a.state, a.resolvedAt])).toEqual([["r|w0|b", "open", null], ["r|w0|a", "resolved", 30 * SEC]]);
    expect(run(rules, [ev("a", "t0", 0), ev("b", "t0", 10 * SEC)], 20 * SEC).alerts.map((a) => a.id)).toEqual(["r|w0|b"]);
  });

  it("P-SK-12: an open elapsed alert stays open while the log is unchanged", () => {
    const rules = load(elapsed(10 * SEC));
    fc.assert(
      fc.property(arbEvents(arbTypeIds(2), 8), arbInstant, fc.integer({ min: 0, max: 10_000_000 }), (events, t, dt) => {
        const open = run(rules, events, t).alerts.filter((a) => a.state === "open").map((a) => a.id);
        const later = new Map(run(rules, events, t + dt).alerts.map((a) => [a.id, a.state]));
        for (const id of open) expect(later.get(id)).toBe("open");
      }),
      { numRuns: fcRuns() },
    );
  });

  it("interval: flags a repeat closer than the gap and stays open until acknowledged", () => {
    const rules = load({ ...base, id: "i", kind: "interval", event: { type: "t0" }, minGap: { kind: "fixed", value: asDuration(10 * SEC) } });
    const events = [ev("a", "t0", 0), ev("b", "t0", 9 * SEC), ev("c", "t0", 19 * SEC)];
    const a = run(rules, events, 100 * SEC).alerts;
    expect(a.map((x) => [x.id, x.state, x.cause])).toEqual([["i|w0|b", "open", ["a", "b"]]]);
    const acked = run(rules, [...events, ev("k", "core.ack", 50 * SEC, { alertId: "i|w0|b" }, "c2")], 100 * SEC).alerts;
    expect(acked[0]).toMatchObject({ state: "acknowledged", acknowledgedBy: "c2" });
  });

  it("count: window edges are exclusive left, inclusive right", () => {
    const rules = load({ ...base, id: "c", kind: "count", event: { type: "t0" }, window: asDuration(10 * SEC), op: "gte", n: 2 });
    const events = [ev("a", "t0", 0), ev("b", "t0", 10 * SEC)];
    expect(run(rules, events, 20 * SEC).alerts).toEqual([]);
    const hit = run(rules, [ev("a", "t0", 0), ev("b", "t0", 10 * SEC - 1)], 10 * SEC - 1).alerts;
    expect(hit[0]).toMatchObject({ state: "open", firedAt: 10 * SEC - 1 });
    const after = run(rules, [ev("a", "t0", 0), ev("b", "t0", 10 * SEC - 1)], 10 * SEC).alerts;
    expect(after[0]).toMatchObject({ state: "resolved", resolvedAt: 10 * SEC });
  });

  it("threshold: a run of meeting events is one alert, resolved by the next event that does not meet", () => {
    const rules = load({ ...base, id: "h", kind: "threshold", event: { type: "t0" }, field: "n", op: "gte", value: 5 });
    const events = [ev("a", "t0", 1, { n: 6 }), ev("b", "t0", 2, { n: 7 }), ev("c", "t0", 3, { n: 1 }), ev("d", "t0", 4, { n: 5 })];
    expect(run(rules, events, 10).alerts.map((x) => [x.id, x.state])).toEqual([["h|w0|d", "open"], ["h|w0|a", "resolved"]]);
  });

  it("checklist: tri-state answers with match list; cause carries the triggering item ids", () => {
    const rules = load({ ...base, id: "k", kind: "checklist", event: { type: "t0" }, itemIds: ["i0", "i1"], op: "any", answers: "tri", match: ["yes", "unsure"] });
    const hit = run(rules, [ev("a", "t0", 1, { answers: { i0: "no", i1: "unsure" } })], 5).alerts;
    expect(hit[0]?.cause).toEqual(["a", "i1"]);
    const none = run(rules, [ev("a", "t0", 1, { answers: { i0: "no", i1: "no" } })], 5).alerts;
    expect(none).toEqual([]);
    const yesOnly = load({ ...base, id: "k", kind: "checklist", event: { type: "t0" }, itemIds: ["i0", "i1"], op: "any", answers: "tri" });
    expect(run(yesOnly, [ev("a", "t0", 1, { answers: { i0: "no", i1: "unsure" } })], 5).alerts).toEqual([]);
  });

  it("phase: reports the phase and its bounds, and alerts only for phases with a severity", () => {
    const rules = load({
      ...base, id: "p", kind: "phase", anchor: { type: "t0" },
      phases: [
        { id: "a", from: asDuration(0), to: asDuration(10 * SEC) },
        { id: "b", from: asDuration(10 * SEC), to: asDuration(30 * SEC), alertSeverity: "urgent" },
      ],
    });
    const mid = run(rules, [ev("x", "t0", 100)], 100 + 20 * SEC);
    expect(mid.phases[0]).toMatchObject({ phaseId: "b", anchorEventId: "x", phaseStartedAt: 100 + 10 * SEC, phaseEndsAt: 100 + 30 * SEC });
    expect(mid.alerts.map((a) => [a.severity, a.state])).toEqual([["urgent", "open"]]);
    expect(run(rules, [ev("x", "t0", 100)], 100 + 40 * SEC).alerts[0]?.state).toBe("resolved");
    expect(run(rules, [], 5).phases[0]).toMatchObject({ phaseId: null, anchorEventId: null });
  });
});

describe("evaluate (SK-24)", () => {
  it("a rule that needs a caregiver value is not evaluated and is reported; the value is minutes", () => {
    const rules = load({ ...elapsed(0), after: { kind: "caregiver", key: "gap" } });
    const events = [ev("a", "t0", 0)];
    const none = run(rules, events, 60 * MS_PER_MINUTE);
    expect(none.alerts).toEqual([]);
    expect(none.needsInput).toEqual([{ ruleId: "r", key: "gap" }]);
    const bound = run(rules, events, 60 * MS_PER_MINUTE, { gap: 60 });
    expect(bound.needsInput).toEqual([]);
    expect(bound.alerts[0]?.firedAt).toBe(60 * MS_PER_MINUTE);
  });

  it("disabled rules never fire and never ask for input", () => {
    const rules = load({ ...elapsed(0), enabled: false, after: { kind: "caregiver", key: "gap" } });
    expect(run(rules, [ev("a", "t0", 0)], 1)).toEqual({ alerts: [], phases: [], needsInput: [] });
  });

  it("orders by severity, then newest first, then id; voiding an ack reopens the alert", () => {
    const rules = load(
      { ...elapsed(0), id: "x", severity: "info" },
      { ...elapsed(0), id: "y", severity: "urgent", event: { type: "t1" } },
    );
    const events = [ev("a", "t0", 1), ev("b", "t0", 2), ev("c", "t1", 1)];
    expect(run(rules, events, 5).alerts.map((a) => a.id)).toEqual(["y|w0|c", "x|w0|b", "x|w0|a"]);
    const ack = ev("k", "core.ack", 3, { alertId: "x|w0|b" });
    expect(run(rules, [...events, ack], 5).alerts.find((a) => a.id === "x|w0|b")?.state).toBe("acknowledged");
    const voidAck = ev("v", "core.void", 4, { target: "k" });
    expect(run(rules, [...events, ack, voidAck], 5).alerts.find((a) => a.id === "x|w0|b")?.state).toBe("open");
  });

  it("an acknowledgement of a resolved alert is ignored", () => {
    const rules = load(elapsed(0));
    const events = [ev("a", "t0", 1), ev("b", "t0", 2), ev("k", "core.ack", 3, { alertId: "r|w0|a" })];
    expect(run(rules, events, 5).alerts.find((a) => a.id === "r|w0|a")).toMatchObject({ state: "resolved" });
  });
});
