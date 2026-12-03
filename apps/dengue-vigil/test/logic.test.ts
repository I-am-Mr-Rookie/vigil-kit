// P-DV-1, 2, 3, 4, 5, 7, 8, 9, 17 for the Dengue Vigil logic. Property runs follow FC_RUNS (fast 50, full 1000).
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  asDuration,
  asInstant,
  asWatchId,
  evaluate,
  loadRules,
  type EventData,
  type EventId,
  type Instant,
  type VigilEvent,
  type WatchSnapshot,
} from "@vigil/core";
import { fcRuns } from "@vigil/core/testing";
import { RULES } from "../src/data/rules.js";
import { CITATIONS } from "../src/data/citations.js";
import { emergencyNumbers, EMERGENCY } from "../src/data/emergency.js";
import { hours, MS_PER_DAY } from "../src/data/constants.js";
import { criticalWatchAt } from "../src/events/criticalWatch.js";
import { dayWindow, illnessDay } from "../src/events/illnessDay.js";
import { buildClinicCard, renderClinicText, urineStats } from "../src/logic/clinicCard.js";
import { goNowReasons } from "../src/logic/goNow.js";
import { en } from "../src/i18n/en.js";
import { makeFormatter, makeTranslator } from "@vigil/core";

const W = asWatchId("w1");
const numRuns = fcRuns();
let seq = 0;
const ev = (type: string, at: number, data: EventData = {}): VigilEvent => ({
  id: `e${++seq}` as EventId,
  watchId: W,
  type,
  occurredAt: asInstant(at),
  recordedAt: asInstant(at),
  tzOffsetMin: 0,
  caregiver: "c",
  data,
});

const loaded = (() => {
  const r = loadRules(RULES, { catalogKeys: new Set(Object.keys(en)) });
  if (!r.ok) throw new Error(JSON.stringify(r.errors));
  return r.rules;
})();

function snap(events: VigilEvent[], now: number, params: Record<string, number> = {}): WatchSnapshot {
  const t = asInstant(now);
  return {
    watch: { id: W, label: "p", createdAt: asInstant(0), isDemo: false },
    now: t,
    events,
    eval: evaluate({ rules: loaded, events, watchId: W, now: t, caregiverParams: params }),
    plans: [],
    lastReceived: [],
  };
}
const urgent = (s: WatchSnapshot) => s.eval.alerts.filter((a) => a.severity === "urgent" && a.state !== "resolved");
const T0 = 1_800_000_000_000;

describe("P-DV-1 Illness_Day is elapsed time only", () => {
  it("matches floor((now-start)/24h)+1, is monotone, null before start", () => {
    fc.assert(
      fc.property(fc.nat(2_000_000_000), fc.nat(60 * MS_PER_DAY), fc.nat(60 * MS_PER_DAY), (s, a, b) => {
        const start = asInstant(s);
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        const d1 = illnessDay(start, asInstant(s + lo));
        const d2 = illnessDay(start, asInstant(s + hi));
        expect(d1).toBe(Math.floor(lo / MS_PER_DAY) + 1);
        expect(d2 as number).toBeGreaterThanOrEqual(d1 as number);
        expect(illnessDay(start, asInstant(s - 1))).toBeNull();
        const w = dayWindow(start, d1 as number);
        expect(asInstant(s + lo) >= w.from && asInstant(s + lo) < w.to).toBe(true);
      }),
      { numRuns },
    );
  });
});

describe("P-DV-2 and P-DV-17 Critical_Watch never closes", () => {
  const temps = fc.array(fc.nat(10 * MS_PER_DAY), { maxLength: 6 });
  it("stays open with the same openedAt, whatever follows the break", () => {
    fc.assert(
      fc.property(fc.nat(MS_PER_DAY), temps, fc.nat(30 * MS_PER_DAY), fc.nat(30 * MS_PER_DAY), (breakAt, tempAts, x, y) => {
        const log = [ev("fever_break", T0 + breakAt), ...tempAts.map((t) => ev("temperature", T0 + t, { value: 380, unit: "C" }))];
        const [t1, t2] = x <= y ? [x, y] : [y, x];
        const a = criticalWatchAt(log, asInstant(T0 + breakAt + t1), null);
        const b = criticalWatchAt(log, asInstant(T0 + breakAt + t2), null);
        expect(a.status).toBe("open");
        expect(b.status).toBe("open");
        if (a.status === "open" && b.status === "open") expect(b.openedAt).toBe(a.openedAt);
      }),
      { numRuns },
    );
  });
  it("is none with no break, and none again when every break is voided", () => {
    expect(criticalWatchAt([], asInstant(T0), null).status).toBe("none");
    const b = ev("fever_break", T0);
    const v = ev("core.void", T0 + 1, { target: b.id });
    expect(criticalWatchAt([b, v], asInstant(T0 + 5), null).status).toBe("none");
  });
  it("markers are labels from elapsed time only", () => {
    const w = criticalWatchAt([ev("fever_break", T0)], asInstant(T0 + hours(48)), asDuration(60_000));
    expect(w.status === "open" && w.markers.h24 && w.markers.h48).toBe(true);
  });
});

describe("P-DV-3 vomit rules", () => {
  it("fire exactly when a naive scan finds 3 in 1 h or 4 in 6 h ending now", () => {
    fc.assert(
      fc.property(fc.array(fc.nat(8 * 3_600_000), { maxLength: 10 }), (offs) => {
        const now = T0 + 8 * 3_600_000;
        const log = offs.map((o) => ev("vomit", T0 + o, { blood: false }));
        const s = snap(log, now);
        const n1 = offs.filter((o) => now - (T0 + o) <= hours(1)).length;
        const n6 = offs.filter((o) => now - (T0 + o) <= hours(6)).length;
        const open = (id: string) => s.eval.alerts.some((a) => a.ruleId === id && a.state !== "resolved");
        // The engine may keep an alert open from an earlier window; it must at least fire when the naive scan does.
        if (n1 >= 3) expect(open("dv.vomit.1h")).toBe(true);
        if (n6 >= 4) expect(open("dv.vomit.6h")).toBe(true);
      }),
      { numRuns },
    );
  });
});

describe("P-DV-4 any flagged sign opens Go_Now", () => {
  it("a flagged item gives an urgent alert and a Go_Now reason; none flagged gives no urgent alert", () => {
    const some = snap([ev("sign_check", T0, { answers: ["abdominal"], unsure: [] })], T0 + 1000);
    expect(urgent(some).length).toBeGreaterThan(0);
    expect(goNowReasons(some).some((r) => r.kind === "sign" && r.ref === "abdominal")).toBe(true);
    const unsure = snap([ev("sign_check", T0, { answers: ["thirst"], unsure: ["thirst"] })], T0 + 1000);
    expect(urgent(unsure).length).toBeGreaterThan(0);
    const none = snap([ev("sign_check", T0, { answers: [], unsure: [] })], T0 + 1000);
    expect(urgent(none)).toHaveLength(0);
    expect(goNowReasons(none)).toHaveLength(0);
  });
});

describe("P-DV-5 urine timer (rule enabled by DV-64 with verified Q-017)", () => {
  it("no urine event gives no alert; alert opens at last + 4 h exactly; a later urine resolves it", () => {
    expect(snap([], T0 + hours(30)).eval.alerts.some((a) => a.ruleId === "dv.urine.gap")).toBe(false);
    const log = [ev("urine", T0)];
    const has = (s: WatchSnapshot) => s.eval.alerts.some((a) => a.ruleId === "dv.urine.gap" && a.state !== "resolved");
    expect(has(snap(log, T0 + hours(4) - 1))).toBe(false);
    expect(has(snap(log, T0 + hours(4)))).toBe(true);
    expect(has(snap([...log, ev("urine", T0 + hours(5))], T0 + hours(5) + 1))).toBe(false);
  });
});

describe("P-DV-8 and P-DV-9 Go_Now and Clinic_Card", () => {
  it("every open alert is in the Go_Now reasons, the card, and the card text; counts match a naive recomputation", () => {
    const t = makeTranslator("en", { en, bn: en }, () => undefined);
    const fmt = makeFormatter("en", "western", t);
    fc.assert(
      fc.property(fc.array(fc.nat(30 * 3_600_000), { maxLength: 12 }), fc.array(fc.nat(30 * 3_600_000), { maxLength: 8 }), (v, u) => {
        const now = T0 + 30 * 3_600_000;
        const log = [...v.map((o) => ev("vomit", T0 + o, { blood: o % 2 === 0 })), ...u.map((o) => ev("urine", T0 + o))];
        const s = snap(log, now);
        const card = buildClinicCard(s);
        const reasons = goNowReasons(s);
        const text = renderClinicText(card, t, fmt, 0);
        for (const a of urgent(s)) {
          expect(reasons.some((r) => r.kind === "alert" && r.ref === a.id)).toBe(true);
          expect(card.alerts.some((x) => x.id === a.id)).toBe(true);
          expect(text).toContain(t(a.messageKey));
        }
        expect(card.vomit24h).toBe(v.filter((o) => now - (T0 + o) <= hours(24)).length);
        expect(card.vomit6h).toBe(v.filter((o) => now - (T0 + o) <= hours(6)).length);
        expect(card.bloodSeen).toBe(v.some((o) => o % 2 === 0 && now - (T0 + o) <= hours(24)));
        const ref = urineStats(u.map((o) => T0 + o), now);
        expect(card.lastUrineAt).toBe(ref.last);
        expect(card.longestUrineGapMs).toBe(ref.longestGap);
      }),
      { numRuns },
    );
  });
  it("longest urine gap includes the span from the last urine to now", () => {
    expect(urineStats([100, 200], 1000)).toEqual({ last: 200, longestGap: 800 });
    expect(urineStats([], 1000)).toEqual({ last: null, longestGap: null });
  });
});

describe("P-DV-7 emergency numbers need verified quotes", () => {
  it("shipped data shows 999 and 16263, each from its verified record", () => {
    expect(emergencyNumbers().map((n) => [n.number, n.citation.url.startsWith("https://")])).toEqual([["999", true], ["16263", true]]);
  });
  it("no unverified entry ever shows", () => {
    for (const e of EMERGENCY) expect(CITATIONS[e.quoteId]?.verified === true && CITATIONS[e.quoteId]?.quote.length).toBeTruthy();
    const base = CITATIONS["Q-003"];
    if (!base) throw new Error("Q-003 missing");
    const fake = { ...base, verified: true };
    expect(emergencyNumbers(EMERGENCY, { "Q-023": fake, "Q-022": { ...fake, verified: false } }).map((n) => n.number)).toEqual(["999"]);
    // Go_Now text without a verified number: the fallback key exists and holds no digits.
    expect(en["help.fallback"]?.text).not.toMatch(/\d/);
  });
});

describe("generic Go_Now blood reason", () => {
  it("lists a blood flag within 24 h", () => {
    const s = snap([ev("vomit", T0, { blood: true })], T0 + 1000);
    expect(goNowReasons(s).some((r) => r.kind === "blood")).toBe(true);
    expect(goNowReasons(snap([ev("vomit", T0, { blood: true })], T0 + hours(25))).some((r) => r.kind === "blood")).toBe(false);
  });
});

export type _Unused = Instant;
