// Dengue Vigil design tokens (DV-REVISION.md section 1, Koushik's revision R2 of 2026-12-03): grey page, white cards, black ink,
// one amber flame, red only for the hospital. Data only: theme.ts maps them onto the core ThemeTokens, and tokenCss turns
// them into CSS variables per theme. test/ui2-contrast.test.ts checks the listed contrast pairs.
// #FFFFFF appears in day for the card, hero, tab bar, button ink, text on red and Bati's cut lines. This is the one file
// the pure-white source check exempts. Red appears only where the revision allows it.

export type ThemeMode = "day" | "night";

export interface DvColors {
  /** The page. */
  readonly bg: string;
  /** Cards, tiles, top circles and the language pill. */
  readonly surface: string;
  /** The Today hero card (night is a gradient; its lightest stop is the first hex value). */
  readonly hero: string;
  /** Ink: text, ring arc, Bati body, timeline fill. */
  readonly text: string;
  /** Secondary text. */
  readonly muted: string;
  /** Non-text only: timeline ticks and today's outline. */
  readonly ink3: string;
  readonly line: string;
  /** Chips. Chip text is always `text`. */
  readonly chip: string;
  readonly track: string;
  /** Primary button and its ink. */
  readonly btn: string;
  readonly btnInk: string;
  /** Bati's flame and the Spark only. */
  readonly flame: string;
  readonly flameCore: string;
  /** Bati's cut lines. */
  readonly cut: string;
  /** The hospital red: pill, 22 px mark, day Go header. */
  readonly urgent: string;
  /** Red-family text on the page or on the soft tint (night: the Go header ink). */
  readonly urgentText: string;
  /** Text on the red. */
  readonly onUrgent: string;
  /** Soft red: alerts, night Go header. */
  readonly urgentTint: string;
  readonly scrim: string;
  /** The Undo button on the toast: lighter than the toast by day, darker by night, so the toast text reads on it. */
  readonly toastBtn: string;
  /** Tab bar and the active tab pill. */
  readonly dock: string;
  readonly dockOn: string;
  readonly shadow: string;
  readonly dockShadow: string;
}

export const DAY: DvColors = {
  bg: "#EFF0F2",
  surface: "#FFFFFF",
  hero: "#FFFFFF",
  text: "#141414",
  muted: "#6B6B70",
  ink3: "#B4B4B9",
  line: "#E2E3E7",
  chip: "#E3E4E8",
  track: "#E7E8EB",
  btn: "#141414",
  btnInk: "#FFFFFF",
  flame: "#F2A33A",
  flameCore: "#FFD98C",
  cut: "#FFFFFF",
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
};

export const NIGHT: DvColors = {
  bg: "#000000",
  surface: "#1C1C1E",
  hero: "linear-gradient(165deg,#343437,#1D1D1F)",
  text: "#F2F2F3",
  muted: "#A3A3A9",
  ink3: "#55555A",
  line: "#2E2E31",
  chip: "#2C2C2E",
  track: "#2C2C2F",
  btn: "#EDEDEE",
  btnInk: "#111111",
  flame: "#F2A33A",
  flameCore: "#FFD98C",
  cut: "#2C2C2E",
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
};

export const COLORS: Readonly<Record<ThemeMode, DvColors>> = { day: DAY, night: NIGHT };

/** Radii in px (DESIGN-SPEC 3.3). */
export const RADII = {
  sheet: 28,
  sceneSheet: 30,
  dock: 34,
  pill: 34,
  card: 24,
  tile: 22,
  answer: 18,
  round: 999,
  alert: 20,
  iconTile: 14,
} as const;

/** Spacing scale in px, and the page gutter (12 at 360 px wide). */
export const SPACE = [4, 6, 8, 10, 12, 14, 16, 18, 22, 24, 32] as const;
export const GUTTER = { normal: 16, narrow: 12 } as const;

const kebab = (s: string): string => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

function vars(c: DvColors): string {
  const out: string[] = [];
  for (const [k, v] of Object.entries(c)) out.push(`--dv-${kebab(k)}:${v}`);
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
    `--vk-toast:${c.text}`,
    `--vk-on-toast:${c.btnInk}`,
    `--vk-toast-btn:${c.toastBtn}`,
    `--vk-on-urgent:${c.onUrgent}`,
    `--vk-urgent-text:${c.urgentText}`,
    `--vk-urgent-tint:${c.urgentTint}`,
    // Controls and alert cards (SK-6, SK-7): due tint is the chip, note tint is the card.
    `--vk-on-accent:${c.btnInk}`,
    `--vk-due-tint:${c.chip}`,
    `--vk-due-mark:${c.text}`,
    `--vk-note-tint:${c.surface}`,
  );
  return out.join(";");
}

const radiusVars = Object.entries(RADII)
  .map(([k, v]) => `--dv-radius-${kebab(k)}:${v}px`)
  .join(";");
const spaceVars = SPACE.map((v) => `--dv-space-${v}:${v}px`).join(";");

/** Per-theme CSS variables plus the shape and space tokens. The theme ids match theme.ts (data-vk-theme). */
export const tokenCss = `
html{${radiusVars};${spaceVars};--dv-gutter:${GUTTER.normal}px}
@media (max-width:380px){html{--dv-gutter:${GUTTER.narrow}px}}
html[data-vk-theme="dengue-vigil"]{${vars(NIGHT)}}
html[data-vk-theme="dengue-vigil-day"]{${vars(DAY)}}
`;
