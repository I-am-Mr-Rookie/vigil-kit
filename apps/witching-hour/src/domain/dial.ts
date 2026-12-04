import { MS_PER_MINUTE, type VigilEvent } from "@vigil/core";
import { runningFeed } from "./feed.js";

// The night dial (WH-REVISION 5). 8 pm at 9 o'clock, clockwise, 22.5 degrees per hour. Pure geometry and event projection,
// so the angle and the marks are testable without a browser.

export const DIAL = { box: 320, centre: 160, ring: 122, degPerHour: 22.5 } as const;
const MIN_PER_DAY = 1440;
const EIGHT_PM_MIN = 20 * 60;
/** The span drawn as a track: 8 pm to 8 am. */
export const NIGHT_MIN = 720;
/** The dotted quarter after it: 8 am to noon. */
export const DOTTED_END_MIN = 960;

/** Angle in degrees from 12 o'clock, clockwise, in [0, 360). */
export function dialAngle(minutesSince8pm: number): number {
  const a = (270 + (DIAL.degPerHour * minutesSince8pm) / 60) % 360;
  return a < 0 ? a + 360 : a;
}

export function dialPoint(minutesSince8pm: number, r: number): readonly [number, number] {
  const a = (dialAngle(minutesSince8pm) * Math.PI) / 180;
  return [DIAL.centre + r * Math.sin(a), DIAL.centre - r * Math.cos(a)];
}

const f1 = (n: number): string => n.toFixed(1);

/** SVG arc path along radius `r` between two times, clockwise. */
export function arcPath(m1: number, m2: number, r: number): string {
  const [a, b] = dialPoint(m1, r);
  const [c, d] = dialPoint(m2, r);
  const large = ((m2 - m1) * DIAL.degPerHour) / 60 > 180 ? 1 : 0;
  return `M${f1(a)} ${f1(b)} A${r} ${r} 0 ${large} 1 ${f1(c)} ${f1(d)}`;
}

/** Diamond path, `half` from centre to each corner. */
export function diamondPath(x: number, y: number, half: number): string {
  return `M${f1(x)} ${f1(y - half)}L${f1(x + half)} ${f1(y)}L${f1(x)} ${f1(y + half)}L${f1(x - half)} ${f1(y)}Z`;
}

/** Epoch ms of the latest 8 pm local time at or before `now`. */
export function windowStart(now: number, tzOffsetMin: number): number {
  const dayMs = MIN_PER_DAY * MS_PER_MINUTE;
  const local = now + tzOffsetMin * MS_PER_MINUTE;
  let start = Math.floor(local / dayMs) * dayMs + EIGHT_PM_MIN * MS_PER_MINUTE;
  if (start > local) start -= dayMs;
  return start - tzOffsetMin * MS_PER_MINUTE;
}

export interface Mark {
  readonly id: string;
  /** Minutes since 8 pm. */
  readonly at: number;
}
export interface Band {
  readonly id: string;
  readonly from: number;
  readonly to: number;
}
export interface DialMarks {
  /** Minutes since 8 pm for the now hand. */
  readonly now: number;
  readonly feeds: readonly Mark[];
  readonly diapers: readonly Mark[];
  readonly sleeps: readonly Band[];
  /** The running sleep band, growing to now. */
  readonly runningSleep: Band | null;
  /** The running feed band, from its start to now. */
  readonly runningFeed: Band | null;
}

const FEED_TYPES = new Set(["wh.feed_left", "wh.feed_right", "wh.feed_bottle"]);
const DIAPER_TYPES = new Set(["wh.diaper_wet", "wh.diaper_dirty"]);

/** Tonight's marks from the effective events: only the last 8 pm to 8 am window is drawn. */
export function dialMarks(events: readonly VigilEvent[], now: number, tzOffsetMin: number): DialMarks {
  const start = windowStart(now, tzOffsetMin);
  const min = (t: number): number => (t - start) / MS_PER_MINUTE;
  const inNight = (m: number): boolean => m >= 0 && m <= NIGHT_MIN;
  const sorted = events.slice().sort((a, b) => a.occurredAt - b.occurredAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const run = runningFeed(sorted);
  const feeds: Mark[] = [];
  const diapers: Mark[] = [];
  for (const e of sorted) {
    const m = min(e.occurredAt);
    if (!inNight(m) || e.occurredAt > now) continue;
    if (FEED_TYPES.has(e.type) && e.id !== run?.id) feeds.push({ id: e.id, at: m });
    else if (DIAPER_TYPES.has(e.type)) diapers.push({ id: e.id, at: m });
  }
  const sleeps: Band[] = [];
  let open: VigilEvent | null = null;
  for (const e of sorted) {
    if (e.type === "wh.sleep_start" && open === null) open = e;
    else if (e.type === "wh.sleep_end" && open !== null) {
      const from = min(open.occurredAt);
      const to = min(e.occurredAt);
      if (to >= 0 && from <= NIGHT_MIN) sleeps.push({ id: open.id, from: Math.max(0, from), to: Math.min(NIGHT_MIN, to) });
      open = null;
    }
  }
  const sleepFrom = open === null ? null : min(open.occurredAt);
  const nowMin = min(now);
  const runningSleep = open !== null && sleepFrom !== null && sleepFrom <= NIGHT_MIN && nowMin >= 0 ? { id: open.id, from: Math.max(0, sleepFrom), to: Math.min(NIGHT_MIN, nowMin) } : null;
  const runningBand = run !== null && inNight(min(run.occurredAt)) ? { id: run.id, from: min(run.occurredAt), to: Math.min(NIGHT_MIN, nowMin) } : null;
  return { now: nowMin, feeds, diapers, sleeps, runningSleep, runningFeed: runningBand };
}

/** "2:31 am" from an instant, in the device's offset. English only (Witching Hour has no Bangla). */
export function clock12(at: number, tzOffsetMin: number): string {
  const x = new Date(at + tzOffsetMin * MS_PER_MINUTE);
  const h = x.getUTCHours();
  const m = x.getUTCMinutes();
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}
