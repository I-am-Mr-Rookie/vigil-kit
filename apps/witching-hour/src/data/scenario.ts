import { asEventId, asInstant, asWatchId, MS_PER_MINUTE, type EventData, type VigilEvent, type Watch } from "@vigil/core";

/**
 * "Week six, 3 a.m." Made-up night for judges. The demo runs in a memory store with a fixed clock,
 * so a real log is never read or written. The medicine plan below is invented for the demo only.
 */
export const DEMO_NOW = Date.UTC(2026, 11, 2, 21, 0, 0); // 2026-12-03 03:00 in Dhaka
export const DEMO_TZ_MIN = 360;
export const DEMO_BIRTH = { birthY: 2026, birthM: 10, birthD: 21 } as const;

const WATCH_ID = asWatchId("demo-watch");
export const demoWatch: Watch = { id: WATCH_ID, label: "Demo", createdAt: asInstant(DEMO_NOW - 8 * 24 * 60 * MS_PER_MINUTE), isDemo: true };

// [type, minutes before 3 a.m., data]
type Row = readonly [string, number, EventData?];
const DAY = 24 * 60;
// Crying minutes per day, 1 to 6 days ago (the prototype bar chart shape). Own made-up log, not a norm.
const CRY_MIN = [61, 95, 40, 72, 55, 38] as const;
const earlier = (d: number): Row[] => [
  ["wh.feed_left", d * DAY + 45],
  ["wh.diaper_wet", d * DAY + 120],
  ["wh.sleep_start", d * DAY + 300],
  ["wh.sleep_end", d * DAY + 150],
  ["wh.cry_start", d * DAY + 660],
  ["wh.cry_end", d * DAY + 660 - (CRY_MIN[d - 1] ?? 30)],
];
const rows: readonly Row[] = [
  ...[1, 2, 3, 4, 5, 6].flatMap(earlier),
  ["wh.sleep_start", 200],
  ["wh.sleep_end", 150],
  ["wh.diaper_dirty", 130],
  ["wh.feed_bottle", 100, { amount: 90, unit: "ml" }],
  ["wh.cry_start", 110],
  ["wh.cry_end", 62],
  ["wh.diaper_wet", 35],
  ["wh.feed_right", 20],
  ["wh.feed_end", 10],
  ["core.plan", 125, { planId: "demo-plan", name: "Demo medicine", minGapMin: 240, maxPer24h: 4 }],
  ["core.dose", 120, { planId: "demo-plan" }],
  ["wh.profile", 1000, DEMO_BIRTH],
  ["wh.temp", 95, { tenthsC: 374, method: "armpit", ageBand: "under3m" }],
];

export const demoEvents: readonly VigilEvent[] = rows.map(([type, ago, data], i) => {
  const at = asInstant(DEMO_NOW - ago * MS_PER_MINUTE);
  return {
    id: asEventId(`demo-${String(i).padStart(3, "0")}`),
    watchId: WATCH_ID,
    type,
    occurredAt: at,
    recordedAt: at,
    tzOffsetMin: DEMO_TZ_MIN,
    caregiver: "Demo",
    data: data ?? {},
  };
});
