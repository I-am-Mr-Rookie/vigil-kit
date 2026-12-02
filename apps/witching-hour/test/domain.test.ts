import { asEventId, asInstant, asWatchId, MS_PER_HOUR, type Alert, type Formatter, type VigilEvent } from "@vigil/core";
import { fcRuns } from "@vigil/core/testing";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { GHOST } from "../src/data/theme.js";
import { lastBreastSide, lastFeed, runningFeed } from "../src/domain/feed.js";
import { ghostPresence } from "../src/domain/ghost.js";
import { CITATIONS } from "../src/data/generated/citations.js";
import { handoffLines } from "../src/domain/handoffLines.js";
import { en } from "../src/copy/en.js";

const TYPES = ["wh.feed_left", "wh.feed_right", "wh.feed_bottle", "wh.feed_end", "wh.diaper_wet", "wh.sleep_start"] as const;
const arbEvent = fc
  .record({
    n: fc.integer({ min: 0, max: 10_000 }),
    type: fc.constantFrom(...TYPES),
    at: fc.integer({ min: 0, max: 50 }),
  })
  .map(
    ({ n, type, at }): VigilEvent => ({
      id: asEventId(`e${String(n)}`),
      watchId: asWatchId("w"),
      type,
      occurredAt: asInstant(at * 1000),
      recordedAt: asInstant(at * 1000),
      tzOffsetMin: 0,
      caregiver: "",
      data: {},
    }),
  );
// Unique ids so the reference order is total.
const arbEvents = fc.array(arbEvent, { maxLength: 30 }).map((l) => [...new Map(l.map((e) => [e.id, e])).values()]);
const cmp = (a: VigilEvent, b: VigilEvent): number => a.occurredAt - b.occurredAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

describe("P-WH-2 ghost presence", () => {
  it("stays in [floor, 1] and never drops as time grows", () => {
    fc.assert(
      fc.property(fc.nat(10 * MS_PER_HOUR), fc.nat(10 * MS_PER_HOUR), (a, b) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        const p = ghostPresence(lo);
        const q = ghostPresence(hi);
        expect(p).toBeGreaterThanOrEqual(GHOST.floor);
        expect(q).toBeLessThanOrEqual(1);
        expect(q).toBeGreaterThanOrEqual(p);
      }),
      { numRuns: fcRuns() },
    );
  });
  it("uses the floor with no feed", () => {
    expect(ghostPresence(null)).toBe(GHOST.floor);
  });
});

describe("P-WH-3 and P-WH-4 feed projections", () => {
  it("lastFeed, lastBreastSide and runningFeed match a simple reference, in any input order", () => {
    fc.assert(
      fc.property(arbEvents, (evs) => {
        const sorted = [...evs].sort(cmp);
        const feeds = sorted.filter((e) => e.type.startsWith("wh.feed_") && e.type !== "wh.feed_end");
        const breast = feeds.filter((e) => e.type !== "wh.feed_bottle");
        const end = sorted.filter((e) => e.type === "wh.feed_end").at(-1);
        const b = breast.at(-1);
        for (const input of [evs, [...evs].reverse()]) {
          expect(lastFeed(input)?.id).toBe(feeds.at(-1)?.id);
          expect(lastBreastSide(input)).toBe(b === undefined ? null : b.type === "wh.feed_left" ? "left" : "right");
          expect(runningFeed(input)?.id).toBe(b !== undefined && (end === undefined || cmp(b, end) > 0) ? b.id : undefined);
        }
      }),
      { numRuns: fcRuns() },
    );
  });
});

describe("P-WH-6 handoff keeps every alert", () => {
  const alert = (id: string, state: Alert["state"]): Alert => ({
    id,
    ruleId: "r",
    watchId: asWatchId("w"),
    severity: "urgent",
    messageKey: "wh.rule.fever_under_3m.msg",
    citation: CITATIONS["Q-010"] as Alert["citation"],
    state,
    firedAt: asInstant(0),
    resolvedAt: null,
    acknowledgedBy: null,
    acknowledgedAt: null,
    cause: [],
  });
  it("lists one line per open or acknowledged alert", () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom<Alert["state"][]>("open", "acknowledged", "resolved"), { maxLength: 8 }), (states) => {
        const snap = { events: [], plans: [], eval: { alerts: states.map((s, i) => alert(`a${String(i)}`, s)) } };
        const t = (k: string): string => en[k]?.text ?? k;
        const fmt: Formatter = { absolute: () => "x", relative: () => "x", duration: () => "x", number: String };
        const lines = handoffLines(snap, fmt, t, 0);
        expect(lines.filter((l) => l.includes(t("wh.rule.fever_under_3m.msg"))).length).toBe(states.filter((s) => s !== "resolved").length);
      }),
      { numRuns: fcRuns() },
    );
  });
});
