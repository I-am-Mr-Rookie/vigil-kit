// The caregiver's check interval. It is also kept in localStorage per watch so a screen can show it after a reload; the
// rule reads the core copy (a caregiver parameter, no default).
// shortcut: localStorage per watch id; replace with a core snapshot field if core exposes caregiver params.
import type { ScreenContext } from "@vigil/core";
import { SIGN_CHECK_PARAM } from "../data/constants.js";

export const MS_PER_MINUTE = 60_000;
export const INTERVAL_MS = (min: number): number => min * MS_PER_MINUTE;

const everyKey = (id: string) => `dv.every.${id}`;

/** The stored interval in ms, or null when none was chosen. */
export function storedEvery(id: string): number | null {
  try {
    const v = Number(localStorage.getItem(everyKey(id)));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
}

export function storeEvery(id: string, ms: number): void {
  try {
    localStorage.setItem(everyKey(id), String(ms));
  } catch {
    // without storage the choice is shown until the page closes.
  }
}

/** Keeps the caregiver's choice (minutes) for the open watch, in the log's parameters and in the page's storage. */
export function saveInterval(ctx: ScreenContext, min: number): void {
  storeEvery(ctx.snapshot.watch.id, INTERVAL_MS(min));
  void ctx.vigil.setCaregiverParam(ctx.snapshot.watch.id, SIGN_CHECK_PARAM, INTERVAL_MS(min));
}
