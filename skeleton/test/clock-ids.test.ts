import fc from "fast-check";
import { describe, expect, it, vi } from "vitest";
import { asDuration, asInstant, deviceIdSource, FakeClock, seededIdSource, SystemClock } from "../src/index.js";
import { fcRuns } from "../testing/index.js";

describe("clock and ids (SK-10)", () => {
  it("FakeClock: advance, set, tz", () => {
    const c = new FakeClock(asInstant(100), 30);
    c.advance(asDuration(5));
    expect(c.now()).toBe(105);
    c.set(asInstant(7));
    c.setTzOffsetMin(-60);
    expect([c.now(), c.tzOffsetMin()]).toEqual([7, -60]);
  });

  it("FakeClock never reads the wall clock (P-SK-4, clock spy part)", () => {
    const spy = vi.spyOn(Date, "now");
    const rnd = vi.spyOn(Math, "random");
    fc.assert(
      fc.property(fc.nat(1_000_000), fc.array(fc.nat(10_000), { maxLength: 8 }), (start, steps) => {
        const c = new FakeClock(asInstant(start));
        const ids = seededIdSource("s");
        for (const s of steps) {
          c.advance(asDuration(s));
          ids.nextEventId();
        }
        expect(c.now()).toBe(start + steps.reduce((a, b) => a + b, 0));
      }),
      { numRuns: fcRuns() },
    );
    expect(spy).not.toHaveBeenCalled();
    expect(rnd).not.toHaveBeenCalled();
    spy.mockRestore();
    rnd.mockRestore();
    expect(typeof SystemClock.now()).toBe("number");
  });

  it("ids are unique and deterministic", () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 6 }), fc.integer({ min: 1, max: 40 }), (seed, n) => {
        const a = seededIdSource(seed);
        const b = seededIdSource(seed);
        const xs = Array.from({ length: n }, () => a.nextEventId());
        const ys = Array.from({ length: n }, () => b.nextEventId());
        expect(xs).toEqual(ys);
        expect(new Set(xs).size).toBe(n);
        expect(a.nextWatchId()).not.toBe(a.nextEventId());
      }),
      { numRuns: fcRuns() },
    );
  });

  it("deviceIdSource embeds device, time, counter", () => {
    let k = 0;
    const clock = new FakeClock(asInstant(1234));
    const ids = deviceIdSource("dev1", clock, { next: () => k++ });
    expect(ids.nextEventId()).toBe("dev1-e1234-0");
    clock.advance(asDuration(1));
    expect(ids.nextWatchId()).toBe("dev1-w1235-1");
  });
});
