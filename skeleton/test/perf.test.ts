// P-SK-19. Not property based: a timing test, labeled so.
import { describe, expect, it } from "vitest";
import {
  asDuration,
  asEventId,
  asInstant,
  buildHandoff,
  evaluate,
  loadRules,
  MS_PER_HOUR,
  MS_PER_MINUTE,
  type RuleSpec,
  type VigilEvent,
} from "../src/index.js";
import { TEST_WATCH } from "../testing/index.js";

const EVENT_COUNT = 5000;
const RUNS = 20;
/** Budget from the spec; doubled on CI where shared runners are slower. */
const BUDGET_MS = process.env["CI"] === undefined ? 100 : 200;

const cite = {
  sourceId: "s", sourceName: "S", locator: "l", quote: "q", quoteLang: "en", derivation: "d",
  accessed: "2026-01-01", url: "https://example.test/", verified: true,
} as const;
const base = (id: string, kind: RuleSpec["kind"]) => ({ id, enabled: true, severity: "due" as const, messageKey: `m.${id}`, citation: cite, kind });
const specs: RuleSpec[] = [
  { ...base("a", "elapsed"), kind: "elapsed", event: { type: "t0" }, after: { kind: "fixed", value: asDuration(3 * MS_PER_HOUR) } },
  { ...base("b", "interval"), kind: "interval", event: { type: "t1" }, minGap: { kind: "fixed", value: asDuration(MS_PER_HOUR) } },
  { ...base("c", "count"), kind: "count", event: { type: "t2" }, window: asDuration(6 * MS_PER_HOUR), op: "gte", n: 3 },
  { ...base("d", "threshold"), kind: "threshold", event: { type: "t3" }, field: "n", op: "gte", value: 8 },
  { ...base("e", "checklist"), kind: "checklist", event: { type: "t4" }, itemIds: ["i0", "i1"], op: "any" },
  { ...base("f", "phase"), kind: "phase", anchor: { type: "t5" }, phases: [{ id: "p0", from: asDuration(0), to: asDuration(MS_PER_HOUR) }, { id: "p1", from: asDuration(MS_PER_HOUR), to: null }] },
];

describe("P-SK-19 performance (timing test, not a property)", () => {
  it(`evaluate plus handoff over ${String(EVENT_COUNT)} events: median under budget`, () => {
    const r = loadRules(specs, { catalogKeys: new Set(specs.map((s) => s.messageKey)) });
    if (!r.ok) throw new Error("rules");
    const events: VigilEvent[] = Array.from({ length: EVENT_COUNT }, (_, i) => ({
      id: asEventId(`e${String(i)}`), watchId: TEST_WATCH, type: `t${String(i % 6)}`,
      occurredAt: asInstant(i * MS_PER_MINUTE), recordedAt: asInstant(i * MS_PER_MINUTE), tzOffsetMin: 0, caregiver: "c",
      data: { n: i % 10, answers: i % 3 === 0 ? ["i0"] : [] },
    }));
    const now = asInstant(EVENT_COUNT * MS_PER_MINUTE);
    const once = (): number => {
      const t0 = performance.now();
      evaluate({ rules: r.rules, events, watchId: TEST_WATCH, now, caregiverParams: {} });
      buildHandoff({ rules: r.rules, events, watchId: TEST_WATCH, now, caregiverParams: {} });
      return performance.now() - t0;
    };
    once();
    const times = Array.from({ length: RUNS }, once).sort((a, b) => a - b);
    const median = times[RUNS / 2] ?? Infinity;
    console.info(`perf median ${median.toFixed(1)} ms (budget ${String(BUDGET_MS)} ms)`);
    expect(median).toBeLessThan(BUDGET_MS);
  });
});
