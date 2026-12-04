import { MS_PER_HOUR } from "@vigil/core";
import { GHOST } from "../data/theme.js";

/** Smooth S-curve on [0, 1]: x squared times (3 minus 2x). Monotone and continuous. */
export const smooth = (x: number): number => x * x * (3 - 2 * x);

/**
 * Presence from time since the last feed (R2.2). Visual only, no clinical meaning.
 * `0.15 + 0.85 x smooth(min(elapsed / 6 h, 1))`. Never below the floor, never above 1, and never lower for a longer wait (P-WH-2).
 * No feed yet gives the floor.
 */
export function ghostPresence(elapsedMs: number | null): number {
  if (elapsedMs === null || !Number.isFinite(elapsedMs) || elapsedMs <= 0) return GHOST.floor;
  const f = Math.min(1, elapsedMs / (GHOST.fullAfterHours * MS_PER_HOUR));
  return GHOST.floor + (1 - GHOST.floor) * smooth(f);
}

/** While a feed runs the presence is its floor (WH-REVISION 4). Otherwise it follows the time since the last feed. */
export const presenceNow = (elapsedMs: number | null, feedRunning: boolean): number => (feedRunning ? GHOST.floor : ghostPresence(elapsedMs));

/** The glow centre in the 320 x 320 dial box. */
export const GLOW_CENTRE = { x: 160, y: 166 } as const;
/** The glow eases to a new value over this long. Under reduced motion it jumps. */
export const GLOW_EASE_MS = 600;

export interface Glow {
  /** Radius of the amber circle behind the ghost, in dial units. */
  readonly radius: number;
  /** Opacity of that circle, after the theme multiplier `glowA`. */
  readonly opacity: number;
  /** Opacity of the candle halo in the ghost drawing. */
  readonly halo: number;
  /** Milliseconds the change eases over: 0 under reduced motion. The values do not depend on it. */
  readonly easeMs: number;
}

/** Presence drives only the glow radius and opacity and the candle halo (WH-REVISION 4). `glowA` is 0.75 by day and 1 at night. */
export function glowOf(presence: number, glowA: number, reducedMotion: boolean): Glow {
  return {
    radius: 70 + 60 * presence,
    opacity: (0.18 + 0.62 * presence) * glowA,
    halo: 0.08 + 0.22 * presence,
    easeMs: reducedMotion ? 0 : GLOW_EASE_MS,
  };
}
