import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  asEventId,
  asInstant,
  buildHandoff,
  evaluate,
  loadRules,
  makeFormatter,
  renderHandoffText,
  type RuleSpec,
  type Translate,
  type VigilEvent,
} from "../src/index.js";
import { arbEvents, arbInstant, arbRuleSpec, arbTypeIds, fcRuns, TEST_WATCH } from "../testing/index.js";

const KINDS = ["elapsed", "interval", "count", "threshold", "checklist", "phase"] as const;
const tr: Translate = (k) => k;
const fmt = makeFormatter("en", "western", tr);

const arbCase = fc.record({
  specs: fc.array(fc.constantFrom(...KINDS).chain((k) => arbRuleSpec(k)), { maxLength: 5 }),
  events: arbEvents(arbTypeIds(3), 16),
  now: arbInstant,
  tz: fc.integer({ min: -720, max: 840 }),
});

function load(specs: readonly RuleSpec[]) {
  const named = specs.map((s, i) => ({ ...s, id: `r${String(i)}`, messageKey: `m.r${String(i)}` }));
  const r = loadRules(named, { catalogKeys: new Set(named.map((s) => s.messageKey)) });
  if (!r.ok) throw new Error("rules should load");
  return r.rules;
}
const sev = (a: { severity: string }): string => `core.sev.${a.severity}`;

describe("P-SK-8 handoff never drops an alert (SK-42)", () => {
  it("every open or acknowledged alert is in the summary and in one text line", () => {
    fc.assert(
      fc.property(arbCase, ({ specs, events, now, tz }) => {
        const rules = load(specs);
        const input = { rules, events, watchId: TEST_WATCH, now, caregiverParams: {} };
        const want = evaluate(input).alerts.filter((a) => a.state !== "resolved");
        // a periodStart after every alert fired must not hide anything
        const s = buildHandoff({ ...input, periodStart: asInstant(now) });
        expect(s.alerts.map((a) => a.id)).toEqual(want.map((a) => a.id));
        const text = renderHandoffText({ ...s, extraLines: Array.from({ length: 50 }, (_, i) => `x${String(i)}`) }, fmt, tr, { tzOffsetMin: tz });
        const lines = text.split("\n").filter((l) => l.startsWith("- core.sev."));
        expect(lines.length).toBe(want.length);
        for (const a of want) expect(lines.some((l) => l.startsWith(`- ${sev(a)}: ${a.messageKey}`))).toBe(true);
      }),
      { numRuns: fcRuns() },
    );
  });
});

describe("P-SK-9 time-zone independence (SK-42)", () => {
  it("changing tzOffsetMin changes no alert, phase or count", () => {
    fc.assert(
      fc.property(arbCase, fc.integer({ min: -720, max: 840 }), ({ specs, events, now }, tz2) => {
        const rules = load(specs);
        const shifted: VigilEvent[] = events.map((e) => ({ ...e, tzOffsetMin: tz2 }));
        const a = buildHandoff({ rules, events, watchId: TEST_WATCH, now, caregiverParams: {} });
        const b = buildHandoff({ rules, events: shifted, watchId: TEST_WATCH, now, caregiverParams: {} });
        expect({ al: a.alerts, ph: a.phases, c: a.counts, p: a.periodStart }).toEqual({ al: b.alerts, ph: b.phases, c: b.counts, p: b.periodStart });
      }),
      { numRuns: fcRuns() },
    );
  });
});

describe("buildHandoff", () => {
  it("period starts at the latest handoff and counts only app events in it", () => {
    const mk = (id: string, type: string, at: number, data: VigilEvent["data"] = {}): VigilEvent => ({
      id: asEventId(id), watchId: TEST_WATCH, type, occurredAt: asInstant(at), recordedAt: asInstant(at), tzOffsetMin: 0, caregiver: "c", data,
    });
    const events = [mk("a", "t0", 10), mk("h", "core.handoff", 20, { periodStart: 0, periodEnd: 20 }), mk("b", "t0", 30), mk("c", "t1", 40)];
    const s = buildHandoff({ rules: load([]), events, watchId: TEST_WATCH, now: asInstant(50), caregiverParams: {} });
    expect(s.periodStart).toBe(20);
    expect(s.counts).toEqual([{ type: "t0", count: 1 }, { type: "t1", count: 1 }]);
    expect(s.lastByType.map((l) => l.event.id)).toEqual(["b", "c"]);
  });
});


