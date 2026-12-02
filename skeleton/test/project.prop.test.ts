import fc from "fast-check";
import { describe, expect, it, vi } from "vitest";
import {
  asDuration,
  asInstant,
  compareEvents,
  effectiveEvents,
  projectionAt,
  type EventSelector,
  type VigilEvent,
} from "../src/index.js";
import { arbDuration, arbEvents, arbInstant, arbShuffleOf, arbTypeIds, fcRuns } from "../testing/index.js";

const sel = (type: string): EventSelector => ({ type });
const types = arbTypeIds(3);
const arbCase = fc.record({ events: arbEvents(types, 25), now: arbInstant, window: arbDuration, type: fc.constantFrom(...types) });

/** Brute force: clamp future events to `now`, then loop. */
const brute = (events: readonly VigilEvent[], now: number, window: number, type: string): number => {
  let n = 0;
  for (const e of events) {
    const at = Math.min(e.occurredAt, now);
    if (e.type === type && at > now - window && at <= now) n++;
  }
  return n;
};

describe("projections (SK-15)", () => {
  it("P-SK-11: countIn equals brute force, window edges exclusive left, inclusive right", () => {
    fc.assert(
      fc.property(arbCase, ({ events, now, window, type }) => {
        expect(projectionAt(events, now).countIn(sel(type), window)).toBe(brute(events, now, window, type));
      }),
      { numRuns: fcRuns() },
    );
  });

  it("edge: an event exactly `window` before now is out; one ms later is in", () => {
    const mk = (at: number): VigilEvent => ({
      id: "a" as never, watchId: "w" as never, type: "t0", occurredAt: asInstant(at), recordedAt: asInstant(at),
      tzOffsetMin: 0, caregiver: "c", data: {},
    });
    expect(projectionAt([mk(1000)], asInstant(2000)).countIn(sel("t0"), asDuration(1000))).toBe(0);
    expect(projectionAt([mk(1001)], asInstant(2000)).countIn(sel("t0"), asDuration(1000))).toBe(1);
    expect(projectionAt([mk(2000)], asInstant(2000)).countIn(sel("t0"), asDuration(1))).toBe(1);
  });

  it("P-SK-1 (projection part) and P-SK-4: input order does not matter; results repeat; no global clock or random", () => {
    const dateSpy = vi.spyOn(Date, "now");
    const rndSpy = vi.spyOn(Math, "random");
    fc.assert(
      fc.property(
        arbCase.chain((c) => fc.tuple(fc.constant(c), arbShuffleOf(c.events))),
        ([c, shuffled]) => {
          const a = projectionAt(c.events, c.now);
          const b = projectionAt(shuffled, c.now);
          const s = sel(c.type);
          expect(b.lastOf(s)).toEqual(a.lastOf(s));
          expect(b.countIn(s, c.window)).toBe(a.countIn(s, c.window));
          expect(b.sinceLast(s)).toBe(a.sinceLast(s));
          expect(b.sumField(s, "n", c.window)).toBe(a.sumField(s, "n", c.window));
          expect(a.lastOf(s)).toEqual(a.lastOf(s));
        },
      ),
      { numRuns: fcRuns() },
    );
    expect(dateSpy).not.toHaveBeenCalled();
    expect(rndSpy).not.toHaveBeenCalled();
    dateSpy.mockRestore();
    rndSpy.mockRestore();
  });

  it("sinceLast is never negative, even for events after now (future-skew clamp)", () => {
    fc.assert(
      fc.property(arbCase, ({ events, now, type }) => {
        const d = projectionAt(events, now).sinceLast(sel(type));
        if (d !== null) expect(d).toBeGreaterThanOrEqual(0);
      }),
      { numRuns: fcRuns() },
    );
  });

  it("lastOf is the maximum by compareEvents; sumField adds numbers in the window; where filters", () => {
    fc.assert(
      fc.property(arbCase, ({ events, now, window, type }) => {
        const p = projectionAt(events, now);
        const mine = events.filter((e) => e.type === type).sort(compareEvents);
        expect(p.lastOf(sel(type))?.id).toBe(mine[mine.length - 1]?.id);
        const sum = events
          .filter((e) => brute([e], now, window, type) === 1)
          .reduce((s, e) => s + (typeof e.data["n"] === "number" ? e.data["n"] : 0), 0);
        expect(p.sumField(sel(type), "n", window)).toBe(sum);
        const where = { type, where: [{ field: "k", equals: "a" }] };
        const big = asDuration(Number.MAX_SAFE_INTEGER);
        const filtered = events.filter((e) => e.type === type && e.data["k"] === "a").length;
        expect(p.countIn(where, big)).toBe(filtered);      }),
      { numRuns: fcRuns() },
    );
  });

  it("works on the effective log: voided events do not count (R2.2)", () => {
    const base = {
      watchId: "w" as never, type: "t0", recordedAt: asInstant(0), tzOffsetMin: 0, caregiver: "c", data: {},
    };
    const a = { ...base, id: "a" as never, occurredAt: asInstant(5) };
    const v = { ...base, id: "v" as never, type: "core.void", occurredAt: asInstant(6), data: { target: "a" } };
    expect(projectionAt(effectiveEvents([v, a]), asInstant(10)).countIn(sel("t0"), asDuration(100))).toBe(0);
  });
});
