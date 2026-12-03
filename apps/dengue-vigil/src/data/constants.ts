// App constants. Clinical numbers here each trace to a verified quote in docs/clinical/quotes.json; the UI v2 drawing
// constants at the end are not clinical (they size the ring, the lantern and its gauge).
import { asDuration, type Duration } from "@vigil/core";

export const MS_PER_HOUR = 3_600_000;
export const MS_PER_DAY = 24 * MS_PER_HOUR;
export const hours = (n: number): Duration => asDuration(n * MS_PER_HOUR);
export const days = (n: number): Duration => asDuration(n * MS_PER_DAY);

/** Q-007: 3 episodes in 1 hr, or 4 episodes in 6 hrs. Each bound is its own rule. */
export const VOMIT_1H = { windowHours: 1, n: 3 } as const;
export const VOMIT_6H = { windowHours: 6, n: 4 } as const;

/** Q-006: "around 3-7 days after the first sign of illness". Earliest bound: start of Illness_Day 3 (anchor + 2 days). */
export const WINDOW_FROM_DAYS = 2;
export const WINDOW_TO_DAYS = 7;

/** Q-017: "4-6 hours". Earliest bound is 4 h. Rule is disabled until DV-64 enables it. */
export const URINE_AFTER_HOURS = 4;

/** Caregiver param key for the sign-check interval. No default. */
export const SIGN_CHECK_PARAM = "signCheckEveryMs";

/** The check intervals the caregiver can pick, in minutes (dengue-vigil R3.4). None is preselected; there is no default. */
export const INTERVAL_CHOICES_MIN = [30, 60, 120, 180, 240] as const;

// --- Drawing constants (DV-REVISION 4 and 5). Visual only, no clinical meaning: they size the ring and Bati. ---
/** Watch ring in its 200 x 200 viewBox, and its drawn size in CSS px (normal and 360 px wide). */
export const RING = { cx: 100, cy: 100, r: 88, stroke: 10, size: 184, sizeNarrow: 164 } as const;
/** Bati: share of the ring size when inside the ring, and the CSS px size on the saved screen. */
export const BATI_SIZE = { ringShare: 0.56, saved: 150 } as const;
