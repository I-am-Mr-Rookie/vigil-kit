import fc from "fast-check";
import { describe, expect, it, vi } from "vitest";
import {
  asDuration,
  asEventId,
  asInstant,
  asWatchId,
  checkDose,
  createVigil,
  doseViolations,
  DOSE_WINDOW_MS,
  evaluate,
  MS_PER_MINUTE,
  plansOf,
  seededIdSource,
  type AppConfig,
  type EventTypeDef,
  type Vigil,
  type VigilEvent,
} from "../src/index.js";
import { FakeClock, fcRuns, memoryStore, TEST_WATCH } from "../testing/index.js";
import { referenceDoseAllowed } from "../testing/reference.js";

const def: EventTypeDef = { type: "t0", labelKey: "k", iconId: "i", quickLog: false, fields: [] };
const partial: Pick<AppConfig, "eventTypes" | "rules" | "caregiverParams" | "catalogs" | "defaultLang"> = {
  eventTypes: [def], rules: [], caregiverParams: [], catalogs: { en: {}, bn: {} }, defaultLang: "en",
};
const config = partial as AppConfig;
const NOW = 100 * DOSE_WINDOW_MS;

async function boot(seed: string, nowMs = NOW): Promise<{ v: Vigil; clock: FakeClock; store: ReturnType<typeof memoryStore> }> {
  const clock = new FakeClock(asInstant(nowMs));
  const store = memoryStore();
  const v = await createVigil({ config, store, clock, ids: seededIdSource(seed) });
  await store.putWatch({ id: TEST_WATCH, label: "w", createdAt: asInstant(0), isDemo: false });
  return { v, clock, store };
}

const dose = (id: string, atMs: number, planId = "p0", extra: VigilEvent["data"] = {}): VigilEvent => ({
  id: asEventId(id), watchId: TEST_WATCH, type: "core.dose", occurredAt: asInstant(atMs), recordedAt: asInstant(atMs),
  tzOffsetMin: 0, caregiver: "c0", data: { planId, ...extra },
});
const planEvent = (gapMin: number, max: number, extra: VigilEvent["data"] = {}): VigilEvent => ({
  id: asEventId("plan1"), watchId: TEST_WATCH, type: "core.plan", occurredAt: asInstant(0), recordedAt: asInstant(0),
  tzOffsetMin: 0, caregiver: "c0", data: { planId: "p0", name: "unit a", minGapMin: gapMin, maxPer24h: max, ...extra },
});
const planOf = (gapMin: number, max: number) => {
  const p = plansOf([planEvent(gapMin, max)])[0];
  if (p === undefined) throw new Error("plan");
  return p;
};

/** Attempts: minute offsets inside a few days, so histories overlap often. */
const arbAttempts = fc.array(fc.integer({ min: 0, max: 5 * 24 * 60 }), { minLength: 1, maxLength: 14 });
const arbPlanNums = fc.record({ gap: fc.integer({ min: 1, max: 600 }), max: fc.integer({ min: 1, max: 6 }) });

async function history(seed: string, attempts: readonly number[], gap: number, max: number): Promise<VigilEvent[]> {
  const { v, store } = await boot(seed);
  const saved = await v.savePlan(TEST_WATCH, { planId: "p0", name: "unit a", minGapMin: gap, maxPer24h: max });
  if (!saved.ok) throw new Error("plan");
  for (const m of attempts) await v.logDose({ watchId: TEST_WATCH, planId: "p0", occurredAt: asInstant(NOW - m * MS_PER_MINUTE) });
  return [...(await store.eventsOf(TEST_WATCH))];
}
const sorted = (ev: readonly VigilEvent[]): number[] => ev.filter((e) => e.type === "core.dose").map((e) => e.occurredAt).sort((a, b) => a - b);
const pairsOk = (ts: readonly number[], gap: number, max: number): boolean =>
  ts.every((t, i) => ts.every((u, j) => i === j || Math.abs(t - u) >= gap * MS_PER_MINUTE) && ts.filter((u) => u > t - DOSE_WINDOW_MS && u <= t).length <= max);

describe("P-SK-6 dose never early", () => {
  it("accepted doses, in any order, keep the gap and the 24 h maximum; merges that break it are reported as urgent alerts", async () => {
    await fc.assert(
      fc.asyncProperty(arbAttempts, arbAttempts, arbPlanNums, async (a1, a2, { gap, max }) => {
        const h1 = await history("a", a1, gap, max);
        const h2 = await history("b", a2, gap, max);
        const plan = planOf(gap, max);
        expect(pairsOk(sorted(h1), gap, max)).toBe(true);
        expect(doseViolations(plan, h1)).toEqual([]);
        // Merge two histories (the two plan events differ only by id, so keep one).
        const merged = [...h1, ...h2.filter((e) => e.type === "core.dose")];
        const ok = pairsOk(sorted(merged), gap, max);
        const viol = doseViolations(plan, merged);
        expect(viol.length === 0).toBe(ok);
        const alerts = evaluate({
          rules: { _brand: "LoadedRules", all: [] }, events: merged, watchId: TEST_WATCH, now: asInstant(NOW), caregiverParams: {},
        }).alerts;
        expect(alerts.length).toBe(viol.length);
        for (const x of alerts) expect(x).toMatchObject({ severity: "urgent", ruleId: "core.dose.violation", state: "open" });
      }),
      { numRuns: Math.min(fcRuns(), 300) },
    );
  });

  it("an override is logged, exempt from violations, and still counts for later checks", async () => {
    const { v, store } = await boot("o");
    await v.savePlan(TEST_WATCH, { planId: "p0", name: "unit a", minGapMin: 60, maxPer24h: 3 });
    expect((await v.logDose({ watchId: TEST_WATCH, planId: "p0" })).ok).toBe(true);
    const blocked = await v.logDose({ watchId: TEST_WATCH, planId: "p0" });
    expect(blocked).toMatchObject({ ok: false, error: { code: "dose_blocked", check: { reasons: ["too_soon"] } } });
    const noReason = await v.logDose({ watchId: TEST_WATCH, planId: "p0", override: { reason: " " } });
    expect(noReason).toMatchObject({ ok: false, error: { code: "invalid", field: "override" } });
    expect((await v.logDose({ watchId: TEST_WATCH, planId: "p0", override: { reason: "label says so" } })).ok).toBe(true);
    const ev = await store.eventsOf(TEST_WATCH);
    expect(doseViolations(planOf(60, 3), ev)).toEqual([]);
    const next = checkDose({ plan: planOf(60, 3), events: ev, proposedAt: asInstant(NOW + 30 * MS_PER_MINUTE) });
    expect(next.allowed).toBe(false);
  });
});

describe("P-SK-7 dose guard equals brute force", () => {
  it("checkDose matches the reference; nextAllowedAt is allowed and nothing earlier is", () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 0, max: 3 * 24 * 60 }), { maxLength: 9 }),
        fc.integer({ min: 0, max: 3 * 24 * 60 }),
        arbPlanNums,
        (minutes, p, { gap, max }) => {
          const times = minutes.map((m) => m * MS_PER_MINUTE);
          const events = times.map((t, i) => dose(`d${String(i)}`, t));
          const plan = planOf(gap, max);
          const at = p * MS_PER_MINUTE;
          const check = checkDose({ plan, events, proposedAt: asInstant(at) });
          expect(check.allowed).toBe(referenceDoseAllowed(times, at, gap * MS_PER_MINUTE, max, DOSE_WINDOW_MS));
          if (check.nextAllowedAt !== null) {
            const next = check.nextAllowedAt as number;
            expect(referenceDoseAllowed(times, next, gap * MS_PER_MINUTE, max, DOSE_WINDOW_MS)).toBe(true);
            for (let t = at; t < next; t += MS_PER_MINUTE) {
              expect(referenceDoseAllowed(times, t, gap * MS_PER_MINUTE, max, DOSE_WINDOW_MS)).toBe(false);
            }
          } else expect(check.allowed).toBe(true);
        },
      ),
      { numRuns: fcRuns() },
    );
  });

  it("counts doses from every caregiver and ignores other plans and voided doses", () => {
    const events = [dose("a", 0), { ...dose("b", 10 * MS_PER_MINUTE), caregiver: "c9" }, dose("c", 20 * MS_PER_MINUTE, "other")];
    const r = checkDose({ plan: planOf(60, 5), events, proposedAt: asInstant(30 * MS_PER_MINUTE) });
    expect(r.reasons).toEqual(["too_soon"]);
    expect(r.conflictingDoses.map((e) => e.id)).toEqual(["a", "b"]);
    expect(r.lastDose?.id).toBe("b");
    expect(r.nextAllowedAt).toBe(70 * MS_PER_MINUTE);
    const voided: VigilEvent = { ...dose("v", 0), type: "core.void", data: { target: "b" } };
    expect(checkDose({ plan: planOf(5, 5), events: [...events, voided], proposedAt: asInstant(30 * MS_PER_MINUTE) }).allowed).toBe(true);
  });
});

describe("plans (SK-30)", () => {
  it("the latest plan per id wins; invalid data is ignored; nothing is defaulted", () => {
    const later = { ...planEvent(90, 2), id: asEventId("plan2"), occurredAt: asInstant(5), recordedAt: asInstant(5) };
    expect(plansOf([planEvent(60, 3), later]).map((p) => [p.minGap, p.maxPer24h])).toEqual([[90 * MS_PER_MINUTE, 2]]);
    expect(plansOf([planEvent(0, 3)])).toEqual([]);
    expect(plansOf([planEvent(60, 1.5)])).toEqual([]);
    expect(plansOf([planEvent(60, 3, { name: "" })])).toEqual([]);
    expect(plansOf([planEvent(60, 3, { archived: true })])[0]?.archived).toBe(true);
  });
  it("savePlan rejects missing or non-integer numbers and an empty name", async () => {
    const { v } = await boot("s");
    const bad = async (p: { name: string; minGapMin: number; maxPer24h: number }): Promise<unknown> => {
      const r = await v.savePlan(TEST_WATCH, p);
      return r.ok ? null : r.error;
    };
    expect(await bad({ name: " ", minGapMin: 60, maxPer24h: 3 })).toMatchObject({ field: "name" });
    expect(await bad({ name: "a", minGapMin: 0, maxPer24h: 3 })).toMatchObject({ field: "minGapMin" });
    expect(await bad({ name: "a", minGapMin: 60, maxPer24h: 2.5 })).toMatchObject({ field: "maxPer24h" });
    expect(await bad({ name: "a", minGapMin: Number.NaN, maxPer24h: 2 })).toMatchObject({ field: "minGapMin" });
  });
});

describe("facade: acknowledge and watch$ (SK-24, SK-26)", () => {
  it("acknowledge writes a core.ack event and the alert becomes acknowledged", async () => {
    const { v, store, clock } = await boot("k");
    await v.savePlan(TEST_WATCH, { planId: "p0", name: "unit a", minGapMin: 60, maxPer24h: 3 });
    await v.logDose({ watchId: TEST_WATCH, planId: "p0" });
    await v.logDose({ watchId: TEST_WATCH, planId: "p0", override: { reason: "r" } });
    expect((await v.snapshot(TEST_WATCH)).eval.alerts).toEqual([]); // override is exempt
    await store.append([dose("late", NOW + MS_PER_MINUTE)]);
    clock.advance(asDuration(MS_PER_MINUTE * 2));
    const s = await v.snapshot(TEST_WATCH);
    const id = s.eval.alerts[0]?.id ?? "";
    expect(s.eval.alerts[0]?.state).toBe("open");
    expect((await v.acknowledge(TEST_WATCH, id)).ok).toBe(true);
    expect((await v.snapshot(TEST_WATCH)).eval.alerts[0]?.state).toBe("acknowledged");
    expect((await v.acknowledge(TEST_WATCH, "nope")).ok).toBe(false);
    expect(await v.snapshot(asWatchId("w0"))).toMatchObject({ now: clock.now() });
  });

  it("watch$ pushes at once, on every change, and on the 30 s tick; stops after unsubscribe", async () => {
    vi.useFakeTimers();
    try {
      const { v, clock } = await boot("t");
      const seen: number[] = [];
      const stop = v.watch$(TEST_WATCH, (s) => seen.push(s.now));
      await vi.advanceTimersByTimeAsync(0);
      expect(seen).toHaveLength(1);
      await v.savePlan(TEST_WATCH, { planId: "p0", name: "unit a", minGapMin: 60, maxPer24h: 3 });
      await vi.advanceTimersByTimeAsync(0);
      expect(seen.length).toBeGreaterThanOrEqual(2);
      const before = seen.length;
      clock.advance(asDuration(30_000));
      await vi.advanceTimersByTimeAsync(30_000);
      expect(seen.length).toBe(before + 1);
      stop();
      await vi.advanceTimersByTimeAsync(60_000);
      expect(seen.length).toBe(before + 1);
    } finally {
      vi.useRealTimers();
    }
  });
});
