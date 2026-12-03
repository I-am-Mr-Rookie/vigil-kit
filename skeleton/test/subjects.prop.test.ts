import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  asDuration,
  asInstant,
  asWatchId,
  createVigil,
  evaluate,
  FakeClock,
  loadRules,
  memoryStore,
  renderHandoffText,
  seededIdSource,
  makeFormatter,
  type AppConfig,
  type Citation,
  type RuleSpec,
  type Translate,
} from "../src/index.js";
import { arbEvents, arbInstant, arbRuleSpec, arbTypeIds, fcRuns, TEST_WATCH } from "../testing/index.js";

const WB = asWatchId("w-b");
const citation: Citation = {
  sourceId: "s", sourceName: "n", locator: "l", quote: "q", quoteLang: "en", derivation: "d", accessed: "2026-01-01", url: "u", verified: true,
};
const rule: RuleSpec = {
  enabled: true, severity: "urgent", messageKey: "m", citation, id: "r", kind: "elapsed", event: { type: "t0" },
  after: { kind: "fixed", value: asDuration(1000) },
};
const config = (subjects: boolean): AppConfig => ({
  appId: "t", schemaVersion: 1, migrations: [], rules: [rule], caregiverParams: [], defaultLang: "en", scenarios: [],
  eventTypes: [{ type: "t0", labelKey: "type.t0", iconId: "i", fields: [], quickLog: true }],
  catalogs: { en: { m: { text: "Message", status: "reviewed" } }, bn: {} },
  screens: undefined as never, help: undefined as never, firstRun: undefined as never, theme: undefined as never,
  shell: { subjects },
});
async function boot(subjects: boolean) {
  const clock = new FakeClock(asInstant(10_000));
  const v = await createVigil({ config: config(subjects), store: memoryStore(), clock, ids: seededIdSource("s") });
  return { v, clock };
}

describe("subjects (SK-J)", () => {
  it("P-SK-16: events of one watch never change another watch's alerts", () => {
    const specs = fc.constantFrom(...(["elapsed", "interval", "count", "threshold"] as const)).chain((k) => arbRuleSpec(k));
    fc.assert(
      fc.property(fc.array(specs, { maxLength: 4 }), arbEvents(arbTypeIds(3), 12), arbEvents(arbTypeIds(3), 12), arbInstant, (raw, a, b, now) => {
        const named = raw.map((s, i) => ({ ...s, id: `r${String(i)}`, messageKey: `m${String(i)}` }));
        const r = loadRules(named, { catalogKeys: new Set(named.map((s) => s.messageKey)) });
        if (!r.ok) throw new Error("rules should load");
        const mine = a.map((e) => ({ ...e, watchId: TEST_WATCH }));
        const theirs = b.map((e) => ({ ...e, id: `x${e.id}` as typeof e.id, watchId: WB }));
        const solo = evaluate({ rules: r.rules, events: mine, watchId: TEST_WATCH, now, caregiverParams: {} });
        const mixed = evaluate({ rules: r.rules, events: [...mine, ...theirs], watchId: TEST_WATCH, now, caregiverParams: {} });
        expect(mixed).toEqual(solo);
      }),
      { numRuns: fcRuns() },
    );
  });

  it("an alert for person B is in alertsAll and in the handoff of person A; the dose guard stays per person", async () => {
    const { v, clock } = await boot(true);
    const a = await v.createWatch("A");
    const b = await v.createWatch("B");
    clock.advance(asDuration(1));
    await v.log({ watchId: b.id, type: "t0", data: {} });
    clock.advance(asDuration(5000));
    const all = await v.alertsAll();
    expect(all.map((s) => s.watch.label)).toEqual(["A", "B"]);
    expect(all[0]?.alerts).toHaveLength(0);
    expect(all[1]?.alerts.length).toBeGreaterThan(0);
    const h = await v.handoff(a.id);
    expect(h.alerts).toHaveLength(0);
    expect(h.others?.[0]?.watchId).toBe(b.id);
    expect(h.others?.[0]?.alerts.map((x) => x.id)).toEqual(all[1]?.alerts.map((x) => x.id));
    const tr: Translate = (k) => k;
    const text = renderHandoffText(h, makeFormatter("en", "western", tr), tr, { tzOffsetMin: 0 });
    expect(text).toContain("core.handoff.others: B");
    // dose guard: a dose for A leaves B's plan free
    const pa = await v.savePlan(a.id, { name: "p", minGapMin: 60, maxPer24h: 3 });
    const pb = await v.savePlan(b.id, { name: "p", minGapMin: 60, maxPer24h: 3 });
    if (!pa.ok || !pb.ok) throw new Error("plans");
    expect((await v.logDose({ watchId: a.id, planId: String(pa.value.data["planId"]) })).ok).toBe(true);
    expect((await v.logDose({ watchId: b.id, planId: String(pb.value.data["planId"]) })).ok).toBe(true);
  });

  it("a single-subject app has no 'others' in its handoff", async () => {
    const { v, clock } = await boot(false);
    const a = await v.createWatch("A");
    const b = await v.createWatch("B");
    await v.log({ watchId: b.id, type: "t0", data: {} });
    clock.advance(asDuration(5000));
    expect((await v.handoff(a.id)).others).toBeUndefined();
  });

  it("rename and delete: delete removes the person's events and settings, others stay", async () => {
    const { v } = await boot(true);
    const a = await v.createWatch("A");
    const b = await v.createWatch("B");
    await v.log({ watchId: a.id, type: "t0", data: {} });
    await v.log({ watchId: b.id, type: "t0", data: {} });
    expect(await v.renameWatch(a.id, "  Ma ")).toBe(true);
    expect(await v.renameWatch(a.id, " ")).toBe(false);
    expect((await v.watches()).find((w) => w.id === a.id)?.label).toBe("Ma");
    await v.deleteWatch(a.id);
    expect((await v.watches()).map((w) => w.id)).toEqual([b.id]);
    expect((await v.snapshot(b.id)).events).toHaveLength(1);
  });

  it("bundle export and import keep every subject", async () => {
    const one = await boot(true);
    const a = await one.v.createWatch("A");
    const b = await one.v.createWatch("B");
    await one.v.log({ watchId: a.id, type: "t0", data: {} });
    await one.v.log({ watchId: b.id, type: "t0", data: {} });
    const text = JSON.stringify(await one.v.exportBundle([a.id, b.id]));
    const two = await boot(true);
    const r = await two.v.importBundle(text);
    expect(r.ok).toBe(true);
    expect(r.perWatch.map((p) => p.added)).toEqual([1, 1]);
    expect((await two.v.watches()).map((w) => w.label).sort()).toEqual(["A", "B"]);
  });
});
