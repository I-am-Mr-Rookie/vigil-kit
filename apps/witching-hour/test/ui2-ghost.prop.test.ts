import { asEventId, asInstant, asWatchId, MS_PER_HOUR, MS_PER_MINUTE, type VigilEvent } from "@vigil/core";
import { fcRuns } from "@vigil/core/testing";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { dialAngle, dialMarks, windowStart } from "../src/domain/dial.js";
import { GLOW_EASE_MS, glowOf, presenceNow, ghostPresence } from "../src/domain/ghost.js";

// P-U2-6 (WH-REVISION 4): presence drives only the glow behind the ghost. It never decreases while time passes, it sits at the
// floor while a feed runs, and it still changes under reduced motion (only the easing goes away). P-U2-5: the dial mapping.

const arbElapsed = fc.integer({ min: 0, max: 12 * MS_PER_HOUR });
const arbGlowA = fc.constantFrom(0.75, 1);
const FLOOR_GLOW = glowOf(0.15, 1, false);

describe("P-U2-6 ghost presence and the glow", () => {
  it("worked values: 0.15, 0.40 (2 h 10 m), 0.575 (3 h), 1.00 (6 h or more)", () => {
    expect(ghostPresence(0)).toBeCloseTo(0.15, 6);
    expect(Math.abs(ghostPresence(130 * MS_PER_MINUTE) - 0.4)).toBeLessThanOrEqual(0.01);
    expect(ghostPresence(3 * MS_PER_HOUR)).toBeCloseTo(0.575, 6);
    expect(ghostPresence(6 * MS_PER_HOUR)).toBeCloseTo(1, 6);
    expect(ghostPresence(20 * MS_PER_HOUR)).toBe(1);
  });

  it("glow radius, opacity and halo never decrease as time passes", () => {
    fc.assert(
      fc.property(arbElapsed, arbElapsed, arbGlowA, (a, b, glowA) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        const g1 = glowOf(presenceNow(lo, false), glowA, false);
        const g2 = glowOf(presenceNow(hi, false), glowA, false);
        expect(g2.radius).toBeGreaterThanOrEqual(g1.radius);
        expect(g2.opacity).toBeGreaterThanOrEqual(g1.opacity);
        expect(g2.halo).toBeGreaterThanOrEqual(g1.halo);
      }),
      { numRuns: fcRuns() },
    );
  });

  it("follows the formula: radius 70 + 60 p, opacity (0.18 + 0.62 p) x glowA, halo 0.08 + 0.22 p", () => {
    fc.assert(
      fc.property(arbElapsed, arbGlowA, (e, glowA) => {
        const p = ghostPresence(e);
        const g = glowOf(p, glowA, false);
        expect(g.radius).toBeCloseTo(70 + 60 * p, 9);
        expect(g.opacity).toBeCloseTo((0.18 + 0.62 * p) * glowA, 9);
        expect(g.halo).toBeCloseTo(0.08 + 0.22 * p, 9);
        expect(g.radius).toBeGreaterThanOrEqual(FLOOR_GLOW.radius);
        expect(g.radius).toBeLessThanOrEqual(130);
      }),
      { numRuns: fcRuns() },
    );
  });

  it("stays at the floor while a feed runs, at any elapsed time", () => {
    fc.assert(
      fc.property(fc.option(arbElapsed, { nil: null }), arbGlowA, (e, glowA) => {
        expect(presenceNow(e, true)).toBe(0.15);
        expect(glowOf(presenceNow(e, true), glowA, false)).toEqual(glowOf(0.15, glowA, false));
      }),
      { numRuns: fcRuns() },
    );
  });

  it("still updates under reduced motion: same values, no easing", () => {
    fc.assert(
      fc.property(arbElapsed, arbElapsed, arbGlowA, (a, b, glowA) => {
        const p = ghostPresence(a);
        const on = glowOf(p, glowA, false);
        const off = glowOf(p, glowA, true);
        expect({ radius: off.radius, opacity: off.opacity, halo: off.halo }).toEqual({ radius: on.radius, opacity: on.opacity, halo: on.halo });
        expect(on.easeMs).toBe(GLOW_EASE_MS);
        expect(off.easeMs).toBe(0);
        // A later time still gives a bigger glow with motion off.
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        if (ghostPresence(hi) > ghostPresence(lo)) expect(glowOf(ghostPresence(hi), glowA, true).radius).toBeGreaterThan(glowOf(ghostPresence(lo), glowA, true).radius);
      }),
      { numRuns: fcRuns() },
    );
  });

  it("the day multiplier is 0.75 of the night opacity", () => {
    expect(glowOf(0.4, 0.75, false).opacity).toBeCloseTo(glowOf(0.4, 1, false).opacity * 0.75, 9);
  });
});

describe("P-U2-5 the night dial", () => {
  it("maps 8 pm to 270, midnight to 0, 2:31 am to 56.6 and 8 am to 180 degrees", () => {
    expect(dialAngle(0)).toBeCloseTo(270, 9);
    expect(dialAngle(240)).toBeCloseTo(0, 9);
    expect(dialAngle(391)).toBeCloseTo(56.625, 3);
    expect(dialAngle(720)).toBeCloseTo(180, 9);
  });

  it("angle is in [0, 360) and moves 22.5 degrees per hour", () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1440, noNaN: true }), (m) => {
        const a = dialAngle(m);
        expect(a).toBeGreaterThanOrEqual(0);
        expect(a).toBeLessThan(360);
        expect((dialAngle(m + 60) - a + 360) % 360).toBeCloseTo(22.5, 6);
      }),
      { numRuns: fcRuns() },
    );
  });

  it("the window starts at the latest 8 pm local time at or before now", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1_700_000_000_000, max: 1_900_000_000_000 }), fc.integer({ min: -720, max: 840 }), (now, tz) => {
        const start = windowStart(now, tz);
        expect(start).toBeLessThanOrEqual(now);
        expect(now - start).toBeLessThan(24 * MS_PER_HOUR);
        const local = new Date(start + tz * MS_PER_MINUTE);
        expect([local.getUTCHours(), local.getUTCMinutes()]).toEqual([20, 0]);
      }),
      { numRuns: fcRuns() },
    );
  });

  const ev = (id: string, type: string, at: number): VigilEvent => ({
    id: asEventId(id),
    watchId: asWatchId("w"),
    type,
    occurredAt: asInstant(at),
    recordedAt: asInstant(at),
    tzOffsetMin: 0,
    caregiver: "",
    data: {},
  });

  it("draws tonight's marks, a running feed band and a running sleep band", () => {
    const eight = Date.UTC(2026, 11, 3, 20, 0, 0);
    const at = (min: number): number => eight + min * MS_PER_MINUTE;
    const now = at(391);
    const marks = dialMarks(
      [
        ev("a", "wh.feed_left", at(40)),
        ev("b", "wh.diaper_wet", at(90)),
        ev("c", "wh.sleep_start", at(100)),
        ev("d", "wh.sleep_end", at(160)),
        ev("e", "wh.feed_right", at(371)),
        ev("f", "wh.sleep_start", at(380)),
        ev("old", "wh.feed_left", at(-30)),
      ],
      now,
      0,
    );
    expect(marks.now).toBeCloseTo(391, 6);
    expect(marks.feeds.map((m) => m.id)).toEqual(["a"]);
    expect(marks.diapers.map((m) => m.id)).toEqual(["b"]);
    expect(marks.sleeps).toEqual([{ id: "c", from: 100, to: 160 }]);
    expect(marks.runningFeed).toEqual({ id: "e", from: 371, to: 391 });
    expect(marks.runningSleep).toEqual({ id: "f", from: 380, to: 391 });
  });
});
