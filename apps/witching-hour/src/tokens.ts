// Witching Hour design tokens (WH-REVISION.md section 1, Koushik 2026-12-04): the Dengue Vigil R2 family. Night is the default,
// day is the same as DV day. Grey or white cards, ink text, an amber candle, red only for Get help now. Data only: data/theme.ts
// maps them onto the core ThemeTokens, and tokenCss turns them into CSS variables per theme. test/ui2-contrast.test.ts checks
// the listed pairs. #FFFFFF appears in day for the card, hero, dock, button ink, text on red and the dial edge. This is the
// one file the pure-white source check exempts.

export type ThemeMode = "day" | "night";

export interface WhColors {
  /** The page. */
  readonly bg: string;
  /** Cards, tiles, top circles. */
  readonly surface: string;
  /** The Tonight hero card (night is a gradient; its lightest stop is the first hex value). */
  readonly hero: string;
  /** Ink: text, the mobile shapes. */
  readonly text: string;
  /** Secondary text (ink2). */
  readonly muted: string;
  /** Non-text only: the dotted quarter, strings, grab bars. */
  readonly ink3: string;
  readonly line: string;
  readonly chip: string;
  readonly track: string;
  /** Primary button and its ink. */
  readonly btn: string;
  readonly btnInk: string;
  /** The hospital red: Get help now pill and the day header. */
  readonly urgent: string;
  readonly urgentText: string;
  readonly onUrgent: string;
  readonly urgentTint: string;
  readonly scrim: string;
  readonly toastBtn: string;
  readonly dock: string;
  readonly dockOn: string;
  readonly shadow: string;
  readonly dockShadow: string;
  /** The candle, its glow and the now hand. Nothing else. */
  readonly candle: string;
  readonly candleCore: string;
  /** The ghost (fixed in both themes). */
  readonly cream: string;
  readonly eye: string;
  readonly hl: string;
  readonly cheek: string;
  /** Dial marks, legend and icon circles only. Never large fills, never text on a light background. */
  readonly feed: string;
  readonly diaper: string;
  readonly sleep: string;
  /** The icon ink inside those circles (the same in both themes). */
  readonly onCat: string;
  /** Feed-coloured caps text on cards: feed at night, a darker amber by day. */
  readonly feedText: string;
  /** The 2 px edge around dial marks. */
  readonly edge: string;
  /** The hanging stars and moon. */
  readonly mob: string;
  /** The "Too soon" card. */
  readonly warnLine: string;
  readonly warnInk: string;
  /** Multiplies the glow opacity. */
  readonly glowA: string;
}

const SHARED = {
  candle: "#F2A33A",
  candleCore: "#FFD98C",
  cream: "#F1E3D0",
  eye: "#141110",
  hl: "#FFF8EE",
  cheek: "#F2A08A",
  feed: "#F5B57A",
  diaper: "#8FD3C7",
  sleep: "#B9A8F0",
  onCat: "#141414",
} as const;

export const DAY: WhColors = {
  bg: "#EFF0F2",
  surface: "#FFFFFF",
  hero: "#FFFFFF",
  text: "#141414",
  // WH-REVISION lists #77777D here. It measures 4.45 on white and 3.90 on the page, below the 4.5 that 12 to 13 px text
  // needs (tech.md accessibility bar), so day uses the DV day value (5.30 on white, 4.65 on the page). See DECISIONS 2026-12-04.
  muted: "#6B6B70",
  ink3: "#B4B4B9",
  line: "#E2E3E7",
  chip: "#E3E4E8",
  track: "#E7E8EB",
  btn: "#141414",
  btnInk: "#FFFFFF",
  urgent: "#D32F2F",
  urgentText: "#CC2B2B",
  onUrgent: "#FFFFFF",
  urgentTint: "#FCE9E7",
  scrim: "rgba(0,0,0,.3)",
  toastBtn: "#3A3A3D",
  dock: "rgba(255,255,255,.94)",
  dockOn: "#ECEDF0",
  shadow: "0 10px 30px rgba(20,20,20,.05)",
  dockShadow: "0 8px 30px rgba(0,0,0,.08)",
  ...SHARED,
  feedText: "#A25A1A",
  edge: "#FFFFFF",
  mob: "#141414",
  warnLine: "#F0D9A8",
  warnInk: "#9A6A10",
  glowA: "0.75",
};

export const NIGHT: WhColors = {
  bg: "#000000",
  surface: "#1C1C1E",
  hero: "linear-gradient(165deg,#2C2C2F,#19191B)",
  text: "#F2F2F3",
  muted: "#9B9BA1",
  ink3: "#55555A",
  line: "#2E2E31",
  chip: "#2C2C2E",
  track: "#2C2C2F",
  btn: "#EDEDEE",
  btnInk: "#111111",
  urgent: "#D4382D",
  urgentText: "#FF9A8C",
  onUrgent: "#FFFEFE",
  urgentTint: "#3A1A16",
  scrim: "rgba(0,0,0,.3)",
  toastBtn: "#D4D4D8",
  dock: "rgba(28,28,30,.94)",
  dockOn: "#3A3A3D",
  shadow: "none",
  dockShadow: "0 8px 30px rgba(0,0,0,.08)",
  ...SHARED,
  feedText: "#F5B57A",
  edge: "#1E1E20",
  mob: "#F2F2F3",
  warnLine: "#5A4A22",
  warnInk: "#E8B04F",
  glowA: "1",
};

export const COLORS: Readonly<Record<ThemeMode, WhColors>> = { day: DAY, night: NIGHT };

/** Radii in px (WH-REVISION 7). */
export const RADII = { hero: 32, heroSmall: 28, tile: 22, tileSmall: 18, card: 24, sheet: 28, pill: 34, round: 999 } as const;

const kebab = (s: string): string => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

function vars(c: WhColors): string {
  const out: string[] = [];
  for (const [k, v] of Object.entries(c)) out.push(`--wh-${kebab(k)}:${v}`);
  // Core frame variables (skeleton/ui/styles.ts) read these names.
  out.push(
    `--vk-s2:${c.chip}`,
    `--vk-line:${c.line}`,
    `--vk-line-strong:${c.ink3}`,
    `--vk-muted:${c.muted}`,
    `--vk-dock:${c.dock}`,
    `--vk-dock-on:${c.dockOn}`,
    `--vk-dock-shadow:${c.dockShadow}`,
    `--vk-scrim:${c.scrim}`,
    `--vk-toast:${c.btn}`,
    `--vk-on-toast:${c.btnInk}`,
    `--vk-toast-btn:${c.toastBtn}`,
    `--vk-on-urgent:${c.onUrgent}`,
    `--vk-urgent-text:${c.urgentText}`,
    `--vk-urgent-tint:${c.urgentTint}`,
    `--vk-on-accent:${c.btnInk}`,
    `--vk-due-tint:${c.chip}`,
    `--vk-due-mark:${c.text}`,
    `--vk-note-tint:${c.surface}`,
  );
  return out.join(";");
}

/** Per-theme CSS variables. The theme ids match data/theme.ts (data-vk-theme). */
export const tokenCss = `
html[data-vk-theme="witching-hour"]{${vars(NIGHT)}}
html[data-vk-theme="witching-hour-day"]{${vars(DAY)}}
`;
