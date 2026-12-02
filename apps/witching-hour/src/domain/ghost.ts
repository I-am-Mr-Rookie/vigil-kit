import { MS_PER_HOUR } from "@vigil/core";
import { GHOST } from "../data/theme.js";

/**
 * Ghost opacity from time since the last feed. Visual only, no clinical meaning.
 * Never below the floor, never above 1, and never lower for a longer wait (P-WH-2).
 * No feed yet gives the floor.
 */
export function ghostPresence(elapsedMs: number | null): number {
  if (elapsedMs === null || !Number.isFinite(elapsedMs) || elapsedMs <= 0) return GHOST.floor;
  const f = Math.min(1, elapsedMs / (GHOST.fullAfterHours * MS_PER_HOUR));
  return GHOST.floor + (1 - GHOST.floor) * f;
}
