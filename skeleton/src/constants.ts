// The only file in /skeleton allowed to hold numeric constants.
// None of these is a clinical threshold. Each is a unit, a UI size, or a technical limit.

/** Time unit. */
export const MS_PER_SECOND = 1000;
/** Time unit. */
export const MS_PER_MINUTE = 60_000;
/** Time unit. */
export const MS_PER_HOUR = 3_600_000;
/** Unit of the caregiver-entered "max per window" parameter; not a clinical value. */
export const DOSE_WINDOW_MS = 24 * MS_PER_HOUR;
/** Clock-skew allowance for entered times; a technical limit. */
export const FUTURE_SKEW_MS = 5 * MS_PER_MINUTE;
/** How long the undo bar stays; a UI timing. */
export const UNDO_WINDOW_MS = 10 * MS_PER_SECOND;
/** Screen refresh tick; a technical limit. */
export const REFRESH_TICK_MS = 30 * MS_PER_SECOND;
/** Primary touch target size, from the design language. */
export const TOUCH_PRIMARY_PX = 56;
/** Secondary touch target size, from the design language. */
export const TOUCH_SECONDARY_PX = 48;
/** Max characters per QR chunk; a transport limit. */
export const MAX_BUNDLE_QR_CHUNK = 1000;
