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

// --- SK-C additions: formatting and WCAG 2.2 maths (accessibility standard values, not clinical) ---
/** Time unit for formatting. */
export const MINUTES_PER_HOUR = 60;
/** Zero padding width for clock and minute fields. */
export const PAD_WIDTH = 2;
/** WCAG 2.2 AA minimum contrast for normal text. */
export const WCAG_AA_TEXT = 4.5;
/** WCAG 2.2 AA minimum contrast for large text and UI components. */
export const WCAG_AA_UI = 3;
/** WCAG relative luminance weights (red, green, blue). */
export const WCAG_LUMA = [0.2126, 0.7152, 0.0722] as const;
/** WCAG sRGB linearisation constants. */
export const WCAG_SRGB = { threshold: 0.04045, divisor: 12.92, offset: 0.055, scale: 1.055, exponent: 2.4 } as const;
/** WCAG contrast flare term. */
export const WCAG_FLARE = 0.05;
/** 8-bit colour channel maximum. */
export const CHANNEL_MAX = 255;
/** Hex digit base and short-hex width. */
export const HEX_BASE = 16;
/** Months are 1-based in dates. */
export const MONTH_OFFSET = 1;
/** Ring timer: seconds of progress shown as a full ring; a UI scale (one hour). */
export const TIMER_RING_FULL_MS = 3_600_000;
