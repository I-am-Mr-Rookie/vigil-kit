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

// --- UI v2 Run A (U2-A01 to U2-A05): frame, dock, urgent pill, sheet, toast. CSS px and UI timings only (DESIGN-SPEC 4, 7). ---
/** Dock: exactly this many items; the last one opens the More sheet. */
export const DOCK_ITEM_COUNT = 4;
/** Viewport width below which the narrow (360 x 640) frame geometry applies. */
export const FRAME_NARROW_BELOW_PX = 380;
/** Frame and dock geometry at a 390 px wide viewport (DESIGN-SPEC SK-1, SK-2, SK-3, SK-8). */
export const FRAME_WIDE = {
  gutter: 16, gap: 12, padBottom: 120, topBar: 60,
  dockSide: 12, dockBottom: 14, dockHeight: 68, dockRadius: 34, dockGap: 8, dockPad: 6,
  itemMinWidth: 48, itemMinHeight: 56, pillMinWidthFilled: 150, pillMinWidthRing: 118,
} as const;
/** The same geometry below FRAME_NARROW_BELOW_PX (DESIGN-SPEC "at 360 x 640"). */
export const FRAME_NARROW = {
  gutter: 12, gap: 12, padBottom: 120, topBar: 52,
  dockSide: 10, dockBottom: 10, dockHeight: 60, dockRadius: 30, dockGap: 6, dockPad: 4,
  itemMinWidth: 48, itemMinHeight: 52, pillMinWidthFilled: 124, pillMinWidthRing: 112,
} as const;
/** Sheet (SK-4): a downward drag longer than this closes it; CSS px. */
export const SHEET_SWIPE_CLOSE_PX = 64;
/** Sheet rise (T5); UI timing. */
export const SHEET_OPEN_MS = 340;
/** Sheet close (reverse T5); UI timing. */
export const SHEET_CLOSE_MS = 250;
/** Toast countdown ring radius in its 30 x 30 box (SK-5). */
export const TOAST_RING_R = 12.5;

// --- UI v2 Run C1 (U2-C01): controls and alert cards. CSS px and UI timings only (DESIGN-SPEC SK-6, SK-7). ---
/** Disabled primary turns enabled with this colour fade (M6); UI timing. */
export const CONTROL_FADE_MS = 200;
/** Primary button height (SK-6). */
export const PRIMARY_H_PX = 56;
/** Segmented control item height and track padding (SK-6); the item's hit area is grown to TOUCH_SECONDARY_PX. */
export const SEGMENT_ITEM_PX = 40;
export const SEGMENT_PAD_PX = 4;

/** Urgent pill when it sits above the dock (`ui.dockPlacement: "above"`, DV revision R2): height and radius in CSS px. */
export const URGENT_ABOVE_H_PX = 56;
export const URGENT_ABOVE_R_PX = 28;
