import fc from "fast-check";
import { describe, expect, it, vi } from "vitest";
import {
  asDuration,
  asInstant,
  asWatchId,
  createVigil,
  effectiveEvents,
  FUTURE_SKEW_MS,
  MS_PER_MINUTE,
  seededIdSource,
  validateEvent,
  type AppConfig,
  type EventTypeDef,
  type Vigil,
} from "../src/index.js";
import { arbEvents, arbShuffleOf, arbVoids, fcRuns, FakeClock, memoryStore, TEST_WATCH } from "../testing/index.js";

const def: EventTypeDef = {
  type: "t0",
  labelKey: "k",
  iconId: "i",
  quickLog: false,
  fields: [
    { name: "c", kind: "choice", options: ["a", "b"], labelKey: "k", required: true },
    { name: "n", kind: "count", min: 1, max: 3, labelKey: "k", required: false },
    { name: "v", kind: "value", min: 0, max: 10, unitKey: "u", labelKey: "k", required: false },
    { name: "f", kind: "flag", labelKey: "k" },
    { name: "l", kind: "checklist", itemIds: ["x", "y"], labelKey: "k" },
  ],
};
const partial: Pick<AppConfig, "eventTypes"> = { eventTypes: [def, { ...def, type: "t1", fields: [] }] };
const config = partial as AppConfig;

async function boot(start = 1_000_000): Promise<{ v: Vigil; clock: FakeClock; store: ReturnType<typeof memoryStore> }> {
  const clock = new FakeClock(asInstant(start));
  const store = memoryStore();
  const v = await createVigil({ config, store, clock, ids: seededIdSource("s") });
  await store.putWatch({ id: TEST_WATCH, label: "w", createdAt: asInstant(0), isDemo: false });
  return { v, clock, store };
}

describe("validateEvent (SK-13)", () => {
  it("accepts valid data and names the first bad field", () => {
    expect(validateEvent(def, { c: "a", n: 2, v: 1.5, f: true, l: ["x"] }).ok).toBe(true);
    const bad = (data: Record<string, never>): unknown => {
      const r = validateEvent(def, data);
      return r.ok ? null : r.error;
    };
    expect(bad({})).toMatchObject({ code: "invalid", field: "c", messageKey: "log.invalid.required" });
    expect(bad({ c: "z" } as never)).toMatchObject({ field: "c" });
    expect(bad({ c: "a", n: 4 } as never)).toMatchObject({ field: "n" });
    expect(bad({ c: "a", n: 1.5 } as never)).toMatchObject({ field: "n" });
    expect(bad({ c: "a", v: Number.NaN } as never)).toMatchObject({ field: "v" });
    expect(bad({ c: "a", f: "yes" } as never)).toMatchObject({ field: "f" });
    expect(bad({ c: "a", l: ["x", "x"] } as never)).toMatchObject({ field: "l" });
    expect(bad({ c: "a", l: ["q"] } as never)).toMatchObject({ field: "l" });
    expect(bad({ c: "a", extra: 1 } as never)).toMatchObject({ field: "extra" });
  });
});

describe("P-SK-10 void equals absent (SK-13)", () => {
  it("effectiveEvents ignores voided events and voids, in any arrival order", () => {
    const arb = arbEvents(["t0", "t1", "t2"], 12).chain((events) =>
      fc.tuple(arbVoids(events), fc.constant(events)).chain(([voids, evs]) =>
        fc.tuple(arbShuffleOf([...evs, ...voids]), fc.constant(evs), fc.constant(voids)),
      ),
    );
    fc.assert(
      fc.property(arb, ([shuffled, evs, voids]) => {
        const targets = new Set(voids.map((x) => x.data["target"]));
        const expected = evs.filter((e) => !targets.has(e.id));
        const got = effectiveEvents(shuffled);
        expect(new Set(got.map((e) => e.id))).toEqual(new Set(expected.map((e) => e.id)));
        expect(got.some((e) => e.type === "core.void")).toBe(false);
        const times = got.map((e) => e.occurredAt);
        expect(times).toEqual([...times].sort((a, b) => a - b));
      }),
      { numRuns: fcRuns() },
    );
  });
});

describe("createVigil log path (SK-14)", () => {
  it("P-SK-14: rejects exactly when occurredAt > now + skew; any past time is accepted", async () => {
    const { v, clock } = await boot();
    const now = clock.now();
    await fc.assert(
      fc.asyncProperty(fc.integer({ min: -5_000_000, max: 2 * FUTURE_SKEW_MS }), async (delta) => {
        const at = asInstant(now + delta);
        const r = await v.log({ watchId: TEST_WATCH, type: "t1", occurredAt: at, data: {} });
        expect(r.ok).toBe(delta <= FUTURE_SKEW_MS);
        if (!r.ok) expect(r.error).toEqual({ code: "future", maxAllowed: now + FUTURE_SKEW_MS });
      }),
      { numRuns: fcRuns() },
    );
  });

  it("rejections leave the log unchanged; reserved, unknown type and watch are named", async () => {
    const { v, store } = await boot();
    const count = async (): Promise<number> => (await store.eventsOf(TEST_WATCH)).length;
    expect(await v.log({ watchId: TEST_WATCH, type: "core.void", data: {} })).toEqual({
      ok: false,
      error: { code: "reserved_type" },
    });
    expect(await v.log({ watchId: TEST_WATCH, type: "nope", data: {} })).toMatchObject({ error: { code: "unknown_type" } });
    expect(await v.log({ watchId: asWatchId("zz"), type: "t1", data: {} })).toMatchObject({ error: { code: "unknown_watch" } });
    expect(await v.log({ watchId: TEST_WATCH, type: "t0", data: {} })).toMatchObject({ error: { code: "invalid", field: "c" } });
    expect(await count()).toBe(0);
  });

  it("stamps id, times, offset, caregiver; failed storage is reported, not thrown", async () => {
    const { v, clock, store } = await boot();
    clock.setTzOffsetMin(360);
    await store.setMeta("caregiver", "Sam");
    const r = await v.log({ watchId: TEST_WATCH, type: "t1", data: {} });
    expect(r.ok && r.value).toMatchObject({ id: "s-e0", occurredAt: 1_000_000, recordedAt: 1_000_000, tzOffsetMin: 360, caregiver: "Sam" });
    vi.spyOn(store, "append").mockRejectedValueOnce(new Error("disk full"));
    expect(await v.log({ watchId: TEST_WATCH, type: "t1", data: {} })).toEqual({
      ok: false,
      error: { code: "storage", message: "disk full" },
    });
  });

  it("undo records a core.void; the event leaves the effective log; the stored event is unchanged (P-SK-13)", async () => {
    await fc.assert(
      fc.asyncProperty(fc.array(fc.boolean(), { minLength: 1, maxLength: 8 }), async (undoFlags) => {
        const { v, clock, store } = await boot();
        const made = [];
        for (let i = 0; i < undoFlags.length; i++) {
          clock.advance(asDuration(MS_PER_MINUTE));
          const r = await v.log({ watchId: TEST_WATCH, type: "t1", data: {} });
          if (!r.ok) throw new Error("log failed");
          made.push(r.value);
        }
        const before = JSON.stringify(await store.eventsOf(TEST_WATCH));
        for (const [i, flag] of undoFlags.entries()) {
          const target = made[i];
          if (flag && target !== undefined) {
            const u = await v.undo(target.id);
            expect(u.ok && u.value.type).toBe("core.void");
            expect(await v.undo(target.id)).toMatchObject({ ok: false });
          }
        }
        const all = await store.eventsOf(TEST_WATCH);
        const stored = all.filter((e) => e.type !== "core.void");
        expect(JSON.stringify(stored)).toBe(before);
        const kept = effectiveEvents(all).map((e) => e.id);
        expect(kept).toEqual(made.filter((_, i) => !undoFlags[i]).map((e) => e.id));
      }),
      { numRuns: Math.min(fcRuns(), 200) },
    );
  });

  it("undo of an unknown id or of a void is rejected", async () => {
    const { v } = await boot();
    const r = await v.log({ watchId: TEST_WATCH, type: "t1", data: {} });
    if (!r.ok) throw new Error("log failed");
    const u = await v.undo(r.value.id);
    if (!u.ok) throw new Error("undo failed");
    expect(await v.undo(u.value.id)).toMatchObject({ ok: false, error: { messageKey: "log.undo.void" } });
    expect(await v.undo("nope" as never)).toMatchObject({ ok: false, error: { messageKey: "log.undo.unknown" } });
  });

  it("createWatch persists and survives reopening the same store (R1.7)", async () => {
    const { v, store, clock } = await boot();
    const w = await v.createWatch("Night");
    const again = await createVigil({ config, store, clock, ids: seededIdSource("s2") });
    expect((await again.watches()).map((x) => x.id)).toContain(w.id);
    await v.deleteAllData();
    expect(await v.watches()).toEqual([]);
  });
});
