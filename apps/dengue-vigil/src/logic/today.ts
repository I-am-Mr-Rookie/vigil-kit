// Today view model (DV-REVISION 4 and 5). Pure: it reads the event log, the clock and the
// caregiver's interval, and the components only draw what it returns.
// The ring shows the share of the caregiver's own check interval that has passed (P-U2-1, P-U2-10); the timeline
// places elapsed time on a span (P-U2-4, P-U2-19). Nothing here looks at the 24 h or 48 h
// marks: no colour, size or shape changes at either (dengue-vigil R14.3).
import type { Instant, VigilEvent } from "@vigil/core";
import { BATI_SIZE, RING } from "../data/constants.js";
import { criticalWatchAt } from "../events/criticalWatch.js";
import type { ThemeMode } from "../tokens.js";
import { lastCompleteCheck } from "./checks.js";

const MS_PER_MINUTE = 60_000;

export type TodayPhase = "before" | "open-no-interval" | "open" | "due";
export type BatiState = "dozing" | "lit" | "holding";

/**
 * Share of the interval that has passed since `from` (the last Complete_Check since the watch opened, else the watch
 * start): `min(1, minutes / interval)`. Null when there is no start point or no interval.
 */
export function arcShare(from: number | null, now: number, intervalMin: number | null): number | null {
  if (from === null || intervalMin === null || !(intervalMin > 0)) return null;
  const minutes = Math.max(0, now - from) / MS_PER_MINUTE;
  return minutes >= intervalMin ? 1 : minutes / intervalMin;
}

/** Whole minutes until the next check: `max(0, ceil(interval - minutesSince))`. Zero means the check is due. */
export function nextCheckMin(from: number | null, now: number, intervalMin: number | null): number | null {
  if (from === null || intervalMin === null || !(intervalMin > 0)) return null;
  const minutes = Math.max(0, now - from) / MS_PER_MINUTE;
  return Math.max(0, Math.ceil(intervalMin - minutes));
}

/** The Spark at the arc tip, on the ring circle: `x = 100 + 88 sin(2 pi a)`, `y = 100 - 88 cos(2 pi a)`. Day theme only. */
export function spark(a: number | null, mode: ThemeMode): { x: number; y: number } | null {
  if (a === null || mode !== "day") return null;
  const th = 2 * Math.PI * a;
  return { x: RING.cx + RING.r * Math.sin(th), y: RING.cy - RING.r * Math.cos(th) };
}

/** Bati's state: dozing before the watch, holding the clinic card when a check is due, lit otherwise. */
export function batiState(phase: TodayPhase): BatiState {
  return phase === "before" ? "dozing" : phase === "due" ? "holding" : "lit";
}

/** Bati's drawn size in CSS px: 0.56 of the ring size inside the ring, 150 on the saved screen. The viewBox is square. */
export function batiSize(place: "ring" | "ringNarrow" | "saved"): { readonly w: number; readonly h: number } {
  const n = place === "saved" ? BATI_SIZE.saved : Math.round(BATI_SIZE.ringShare * (place === "ring" ? RING.size : RING.sizeNarrow));
  return { w: n, h: n };
}

/** Timeline span in hours: `max(60, h + 12)` for elapsed hours h (DV-REVISION 4). */
export function timelineSpan(h: number): number {
  return Math.max(60, h + 12);
}

/** Position of a point on the timeline as a share of the span S: `h / S`. */
export function timelinePos(h: number, span: number): number {
  return h / span;
}

export interface TimelineView {
  /** Span in hours. */
  readonly span: number;
  /** Positions as shares of the width, 0 to 1. The now position stays below 1: the line never fills. */
  readonly now: number;
  /** Null when Q-001 is not verified: no 24 h or 48 h marks, no label line. */
  readonly m24: number | null;
  readonly m48: number | null;
  readonly label: boolean;
  /** The quote behind the timeline: Q-001, or Q-004 when Q-001 is not verified (P-U2-19). */
  readonly quoteId: "Q-001" | "Q-004";
}

/** The timeline for elapsed hours e (DV-REVISION 4). The marks need Q-001; without it only the line remains. */
export function timelineView(elapsedHours: number, verified: (quoteId: string) => boolean): TimelineView {
  const e = Math.max(0, elapsedHours);
  const span = timelineSpan(e);
  const ok = verified("Q-001");
  return {
    span,
    now: timelinePos(e, span),
    m24: ok ? timelinePos(24, span) : null,
    m48: ok ? timelinePos(48, span) : null,
    label: ok,
    quoteId: ok ? "Q-001" : "Q-004",
  };
}

export interface TodayView {
  readonly phase: TodayPhase;
  /** Fever_Break time, when the watch is open. */
  readonly openedAt: Instant | null;
  readonly elapsedMs: number | null;
  readonly intervalMin: number | null;
  /** The latest Complete_Check since the watch opened, if any. */
  readonly lastCompleteCheckAt: Instant | null;
  /** Where the ring measures from: that check, else the watch start. */
  readonly measureFrom: Instant | null;
  /** Whole minutes passed since `measureFrom`, at most the interval (for the screen-reader line). */
  readonly minutesPassed: number | null;
  readonly arc: number | null;
  readonly spark: { readonly x: number; readonly y: number } | null;
  readonly nextCheckMin: number | null;
  readonly glow: boolean;
  readonly bati: BatiState;
}

export function todayView(input: { events: readonly VigilEvent[]; now: Instant; intervalMin: number | null; mode: ThemeMode }): TodayView {
  const { events, now, mode } = input;
  const intervalMin = input.intervalMin !== null && input.intervalMin > 0 ? input.intervalMin : null;
  const w = criticalWatchAt(events, now, null);
  if (w.status === "none") {
    return {
      phase: "before",
      openedAt: null,
      elapsedMs: null,
      intervalMin,
      lastCompleteCheckAt: null,
      measureFrom: null,
      minutesPassed: null,
      arc: null,
      spark: null,
      nextCheckMin: null,
      glow: false,
      bati: "dozing",
    };
  }
  const done = lastCompleteCheck(events, now);
  const since = done !== null && done.occurredAt >= w.openedAt ? done.occurredAt : null;
  const from = since ?? w.openedAt;
  const arc = arcShare(from, now, intervalMin);
  const next = nextCheckMin(from, now, intervalMin);
  const phase: TodayPhase = intervalMin === null ? "open-no-interval" : next === 0 ? "due" : "open";
  return {
    phase,
    openedAt: w.openedAt,
    elapsedMs: w.sinceMs,
    intervalMin,
    lastCompleteCheckAt: since,
    measureFrom: from,
    minutesPassed: intervalMin === null ? null : Math.min(intervalMin, Math.floor(Math.max(0, now - from) / MS_PER_MINUTE)),
    arc,
    spark: spark(arc, mode),
    nextCheckMin: next,
    glow: true,
    bati: batiState(phase),
  };
}
