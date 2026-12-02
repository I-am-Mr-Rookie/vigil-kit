import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  asDuration,
  asEventId,
  asInstant,
  evaluate,
  loadRules,
  type CaregiverParams,
  type RuleSpec,
  type VigilEvent,
} from "../src/index.js";
import { VOID_TARGET_FIELD } from "../src/internal.js";
import { arbEvents, arbInstant, arbRuleSpec, arbShuffleOf, arbTypeIds, arbVoids, fcRuns, TEST_WATCH } from "../testing/index.js";
import { referenceEvaluate } from "../testing/reference.js";

const types = arbTypeIds(3);
const KINDS = ["elapsed", "interval", "count", "threshold", "checklist", "phase"] as const;

/** Variants exercise selector lists, caregiver params, tri-state checklists and phase alerts. */
function vary(s: RuleSpec, i: number, v: number): RuleSpec {
  const id = `r${String(i)}`;
  const base = { ...s, id, messageKey: `m.${id}` };
  switch (base.kind) {
    case "elapsed":
      return v === 1 ? { ...base, event: [{ type: "t0" }, { type: "t1" }] } : v === 2 ? { ...base, after: { kind: "caregiver", key: "k0" } } : base;
    case "interval":
      return v === 2 ? { ...base, minGap: { kind: "caregiver", key: "k0" } } : base;
    case "checklist":
      return v === 1
        ? { ...base, answers: "tri", match: ["yes", "unsure"] }
        : v === 2
          ? { ...base, answers: "tri", op: "all" }
          : base;
    case "phase":
      return v === 0 ? base : { ...base, phases: base.phases.map((p, j) => (j === 0 || v === 2 ? { ...p, alertSeverity: "due" as const } : p)) };
    default:
      return base;
  }
}

/** Adds checklist answers (both shapes) derived from the neutral `n` field. */
const withAnswers = (e: VigilEvent): VigilEvent => {
  const n = typeof e.data["n"] === "number" ? e.data["n"] : 0;
  const bool = ["i0", "i1"].filter((_, j) => (n >> j) % 2 === 1);
  const tri = { i0: ["yes", "no", "unsure"][n % 3] ?? "no", i1: ["no", "unsure", "yes"][n % 3] ?? "no" };
  return { ...e, data: { ...e.data, answers: n % 2 === 0 ? bool : tri } };
};

const arbCase = fc
  .record({
    base: fc.array(fc.constantFrom(...KINDS).chain((k) => arbRuleSpec(k)), { maxLength: 4 }),
    variants: fc.array(fc.integer({ min: 0, max: 2 }), { minLength: 4, maxLength: 4 }),
    events: arbEvents(types, 14),
    now: arbInstant,
    param: fc.option(fc.integer({ min: 0, max: 900 }), { nil: undefined }),
    ackMask: fc.array(fc.boolean(), { minLength: 12, maxLength: 12 }),
  })
  .chain((c) => arbVoids(c.events).map((voids) => ({ ...c, voids })));

describe("P-SK-5 engine equals reference model", () => {
  it("matches on id, state, firedAt, resolvedAt for every rule kind", () => {
    fc.assert(
      fc.property(arbCase, (c) => {
        const specs = c.base.map((s, i) => vary(s, i, c.variants[i] ?? 0));
        const loaded = loadRules(specs, { catalogKeys: new Set(specs.map((s) => s.messageKey)) });
        if (!loaded.ok) throw new Error("generated rules must load");
        const caregiverParams: CaregiverParams = c.param === undefined ? {} : { k0: c.param };
        const evs = [...c.events.map(withAnswers), ...c.voids];
        const first = evaluate({ rules: loaded.rules, events: evs, watchId: TEST_WATCH, now: c.now, caregiverParams });
        const acks: VigilEvent[] = first.alerts
          .filter((_, i) => c.ackMask[i])
          .map((a, i) => ({
            id: asEventId(`a${String(i)}`), watchId: TEST_WATCH, type: "core.ack", occurredAt: c.now, recordedAt: c.now,
            tzOffsetMin: 0, caregiver: "c1", data: { alertId: a.id },
          }));
        const all = [...evs, ...acks];
        const input = { rules: loaded.rules, events: all, watchId: TEST_WATCH, now: c.now, caregiverParams };
        const got = evaluate(input)
          .alerts.map((a) => ({ id: a.id, state: a.state, firedAt: a.firedAt as number, resolvedAt: a.resolvedAt as number | null }))
          .sort((x, y) => (x.id < y.id ? -1 : 1));
        expect(got).toEqual(referenceEvaluate(input));
      }),
      { numRuns: fcRuns() },
    );
  });
});

describe("P-SK-17 watch isolation and P-SK-10 void equals absent", () => {
  const spec = (id: string): RuleSpec => ({
    id, enabled: true, severity: "due", messageKey: "m", kind: "count", event: { type: "t0" }, window: asDuration(3_600_000), op: "gte", n: 1,
    citation: { sourceId: "s", sourceName: "n", locator: "l", quote: "q", quoteLang: "en", derivation: "d", accessed: "2026-01-01", url: "u", verified: true },
  });
  const rules = (() => {
    const r = loadRules([spec("r0"), { ...spec("r1"), kind: "elapsed", after: { kind: "fixed", value: asDuration(1000) } } as RuleSpec], { catalogKeys: new Set(["m"]) });
    if (!r.ok) throw new Error("load");
    return r.rules;
  })();

  it("events of another watch change nothing", () => {
    fc.assert(
      fc.property(arbEvents(types, 12), arbEvents(types, 12), arbInstant, (a, b, now) => {
        const other = b.map((e) => ({ ...e, id: asEventId(`x${e.id}`), watchId: "w9" as typeof TEST_WATCH }));
        const base = evaluate({ rules, events: a, watchId: TEST_WATCH, now, caregiverParams: {} });
        const mixed = evaluate({ rules, events: [...a, ...other], watchId: TEST_WATCH, now, caregiverParams: {} });
        expect(mixed).toEqual(base);
      }),
      { numRuns: fcRuns() },
    );
  });

  it("voiding a subset equals removing it, whatever the arrival order", () => {
    fc.assert(
      fc.property(
        arbEvents(types, 12).chain((ev) => fc.tuple(fc.constant(ev), fc.subarray(ev.map((e) => e.id)), arbInstant)),
        ([ev, gone, now]) => {
          const voids = gone.map((id, i): VigilEvent => ({
            id: asEventId(`v${String(i)}`), watchId: TEST_WATCH, type: "core.void", occurredAt: asInstant(0), recordedAt: asInstant(i),
            tzOffsetMin: 0, caregiver: "c0", data: { [VOID_TARGET_FIELD]: id },
          }));
          const kept = ev.filter((e) => !gone.includes(e.id));
          const want = evaluate({ rules, events: kept, watchId: TEST_WATCH, now, caregiverParams: {} });
          return fc.assert(
            fc.property(arbShuffleOf([...ev, ...voids]), (order) => {
              expect(evaluate({ rules, events: order, watchId: TEST_WATCH, now, caregiverParams: {} })).toEqual(want);
            }),
            { numRuns: 3 },
          );
        },
      ),
      { numRuns: fcRuns() },
    );
  });
});
