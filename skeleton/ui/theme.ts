import {
  CHANNEL_MAX,
  HEX_BASE,
  WCAG_AA_TEXT,
  WCAG_AA_UI,
  WCAG_FLARE,
  WCAG_LUMA,
  WCAG_SRGB,
} from "../src/constants.js";
import type { Severity } from "../src/rules/types.js";
import type { ThemeTokens } from "../src/theme/tokens.js";

/** Neutral, dim theme for tests and shells. Apps supply their own. */
export const neutralTheme: ThemeTokens = {
  id: "neutral",
  color: {
    bg: "#121316",
    surface: "#1c1e23",
    text: "#d9d6cf",
    textDim: "#a6a39c",
    accent: "#c9a96a",
    urgent: "#ff9d8f",
    due: "#e8c36a",
    info: "#9ab8d4",
    focus: "#e8c36a",
    border: "#3a3d45",
  },
  font: {
    body: "system-ui, sans-serif",
    display: "system-ui, sans-serif",
    numeric: "ui-monospace, monospace",
    scale: 1,
  },
  radius: 12,
  spacing: 8,
  motion: { slow: 600, reduced: false },
  glyphs: {},
};

/** Sets CSS variables on `root`. */
export function applyTheme(t: ThemeTokens, root: HTMLElement): void {
  const s = root.style;
  for (const [k, v] of Object.entries(t.color)) s.setProperty(`--vk-${k}`, v);
  s.setProperty("--vk-font-body", t.font.body);
  s.setProperty("--vk-font-display", t.font.display);
  s.setProperty("--vk-font-numeric", t.font.numeric);
  s.setProperty("--vk-font-scale", String(t.font.scale));
  s.setProperty("--vk-radius", `${t.radius}px`);
  s.setProperty("--vk-space", `${t.spacing}px`);
  s.setProperty("--vk-motion", t.motion.reduced ? "0ms" : `${t.motion.slow}ms`);
  // Lets app CSS pick per-theme values that are not core tokens (for example the toast arc colour).
  root.dataset["vkTheme"] = t.id;
}

/** The two looks an app can have. A saved choice may also be "auto" (see ThemeSwitch). */
export type ThemeMode = "day" | "night";

const MINUTES_PER_DAY = 1440;
const MS_PER_MINUTE = 60_000;
/** Night runs from 18:00 up to 06:00 local time. */
const NIGHT_FROM_MIN = 18 * 60;
const NIGHT_TO_MIN = 6 * 60;

/** Auto theme (P-U2-11): night when the device prefers dark or the local time is from 18:00 up to 06:00. */
export function autoTheme(prefersDark: boolean, minutes: number): ThemeMode {
  if (prefersDark) return "night";
  return minutes >= NIGHT_FROM_MIN || minutes < NIGHT_TO_MIN ? "night" : "day";
}

/** Minutes since local midnight, from an instant in ms and the device offset in minutes. */
export function localMinutes(nowMs: number, tzOffsetMin: number): number {
  const m = Math.floor(nowMs / MS_PER_MINUTE) + tzOffsetMin;
  return ((m % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
}


/** Parses "#rgb" or "#rrggbb". Returns null for anything else. */
function parseHex(hex: string): readonly [number, number, number] | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex);
  const h = m?.[1];
  if (h === undefined) return null;
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  const n = (i: number): number => parseInt(full.slice(i, i + 2), HEX_BASE);
  return [n(0), n(2), n(4)];
}

function luminance(hex: string): number | null {
  const rgb = parseHex(hex);
  if (rgb === null) return null;
  const lin = rgb.map((c) => {
    const v = c / CHANNEL_MAX;
    return v <= WCAG_SRGB.threshold
      ? v / WCAG_SRGB.divisor
      : Math.pow((v + WCAG_SRGB.offset) / WCAG_SRGB.scale, WCAG_SRGB.exponent);
  });
  return (lin[0] ?? 0) * WCAG_LUMA[0] + (lin[1] ?? 0) * WCAG_LUMA[1] + (lin[2] ?? 0) * WCAG_LUMA[2];
}

/** WCAG contrast ratio of two hex colours. NaN if either is not a hex colour. */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  if (la === null || lb === null) return NaN;
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + WCAG_FLARE) / (lo + WCAG_FLARE);
}

type Pair = readonly [name: string, fg: keyof ThemeTokens["color"], bg: keyof ThemeTokens["color"], min: number];
const PAIRS: readonly Pair[] = [
  ["text/bg", "text", "bg", WCAG_AA_TEXT],
  ["text/surface", "text", "surface", WCAG_AA_TEXT],
  ["textDim/bg", "textDim", "bg", WCAG_AA_TEXT],
  ["textDim/surface", "textDim", "surface", WCAG_AA_TEXT],
  ["accent/bg", "accent", "bg", WCAG_AA_TEXT],
  ["urgent/bg", "urgent", "bg", WCAG_AA_TEXT],
  ["urgent/surface", "urgent", "surface", WCAG_AA_TEXT],
  ["due/bg", "due", "bg", WCAG_AA_TEXT],
  ["due/surface", "due", "surface", WCAG_AA_TEXT],
  ["info/bg", "info", "bg", WCAG_AA_TEXT],
  ["info/surface", "info", "surface", WCAG_AA_TEXT],
  ["focus/bg", "focus", "bg", WCAG_AA_UI],
  ["focus/surface", "focus", "surface", WCAG_AA_UI],
];

/** WCAG 2.2 AA check per colour pair: 4.5 for text, 3.0 for focus rings. A non-hex colour fails. */
export function contrastReport(t: ThemeTokens): ReadonlyArray<{ pair: string; ratio: number; pass: boolean }> {
  return PAIRS.map(([pair, fg, bg, min]) => {
    const ratio = contrastRatio(t.color[fg], t.color[bg]);
    return { pair, ratio, pass: ratio >= min };
  });
}

/** Fixed shape marker per severity (never colour alone): info circle, due triangle, urgent octagon. */
export const SEVERITY_SHAPE: Readonly<Record<Severity, { glyph: string; path: string }>> = {
  info: { glyph: "\u25CF", path: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z" },
  due: { glyph: "\u25B2", path: "M12 3L22 21H2z" },
  urgent: { glyph: "\u2BC3", path: "M8 2h8l6 6v8l-6 6H8l-6-6V8z" },
};

/** Crossfade length when the theme swaps on screen. */
export const THEME_FADE_MS = 400;

/** Swaps the theme with a 400 ms crossfade (instant under reduced motion). The class only lives for the fade. */
export function applyThemeFaded(t: ThemeTokens, root: HTMLElement, reduced: boolean): void {
  if (!reduced) {
    root.classList.add("vk-theme-fade");
    setTimeout(() => root.classList.remove("vk-theme-fade"), THEME_FADE_MS);
  }
  applyTheme(t, root);
}
