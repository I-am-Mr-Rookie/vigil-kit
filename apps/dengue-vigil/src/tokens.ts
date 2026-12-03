// Dengue Vigil v2 design tokens (DESIGN-SPEC 3.1 to 3.3). Data only: theme.ts maps them onto the core ThemeTokens, and
// tokenCss turns them into CSS variables per theme. test/ui2-contrast.test.ts checks every listed contrast ratio.
// No pure white anywhere (lightest value #FFFDF6). Urgent red appears only where DESIGN-SPEC 3.1 allows it.

export type ThemeMode = "day" | "night";

export interface DvColors {
  readonly bg: string;
  readonly surface: string;
  readonly s2: string;
  readonly line: string;
  readonly lineStrong: string;
  readonly text: string;
  readonly muted: string;
  readonly accent: string;
  readonly onAccent: string;
  readonly accentTint: string;
  readonly thread: string;
  readonly stitch: string;
  readonly gold: string;
  readonly due: string;
  readonly dueText: string;
  readonly dueTint: string;
  readonly urgent: string;
  readonly urgentText: string;
  readonly onUrgent: string;
  readonly urgentTint: string;
  readonly toast: string;
  readonly onToast: string;
  readonly toastBtn: string;
  readonly scrim: string;
  readonly dock: string;
  readonly dockOn: string;
  readonly shadow: string;
  readonly dockShadow: string;
}

export const DAY: DvColors = {
  bg: "#F3F1E8",
  surface: "#FFFDF6",
  s2: "#E7E4D6",
  line: "#DCD7C4",
  lineStrong: "#8F8872",
  text: "#1B2119",
  muted: "#59604F",
  accent: "#2B7350",
  onAccent: "#F7FBF4",
  accentTint: "#DCEBDD",
  thread: "#2B7350",
  stitch: "#B5AE97",
  gold: "#D9A23A",
  due: "#D9A23A",
  dueText: "#875800",
  dueTint: "#F7E8C6",
  urgent: "#B3261E",
  urgentText: "#B3261E",
  onUrgent: "#FFF6F4",
  urgentTint: "#F7E1DD",
  toast: "#1B2119",
  onToast: "#F3F1E8",
  toastBtn: "#2F382C",
  scrim: "rgba(27,33,25,.42)",
  dock: "#FFFDF6",
  dockOn: "#DCEBDD",
  shadow: "0 1px 2px rgba(27,33,25,.05), 0 8px 22px rgba(27,33,25,.06)",
  dockShadow: "0 10px 28px rgba(27,33,25,.16)",
};

export const NIGHT: DvColors = {
  bg: "#10150F",
  surface: "#191F18",
  s2: "#242B22",
  line: "#2E362C",
  lineStrong: "#7A846F",
  text: "#EAEDE3",
  muted: "#A9B1A0",
  accent: "#7CCB9F",
  onAccent: "#10150F",
  accentTint: "#1F3328",
  thread: "#7CCB9F",
  stitch: "#56604F",
  gold: "#E8BE62",
  due: "#E8BE62",
  dueText: "#E8BE62",
  dueTint: "#33291A",
  urgent: "#FF8A7E",
  urgentText: "#FF8A7E",
  onUrgent: "#1F0A07",
  urgentTint: "#3A1A16",
  toast: "#EAEDE3",
  onToast: "#10150F",
  toastBtn: "#CBD2C4",
  scrim: "rgba(0,0,0,.55)",
  dock: "#191F18",
  dockOn: "#1F3328",
  shadow: "none",
  dockShadow: "0 10px 28px rgba(0,0,0,.5)",
};

export const COLORS: Readonly<Record<ThemeMode, DvColors>> = { day: DAY, night: NIGHT };

/** One color per record type. Always drawn with an icon and a word, never color alone. */
export type CategoryId = "temperature" | "urine" | "vomit" | "medicine" | "check";
export interface CategoryColor {
  readonly text: string;
  readonly tile: string;
}
export const CATEGORIES: Readonly<Record<ThemeMode, Readonly<Record<CategoryId, CategoryColor>>>> = {
  day: {
    temperature: { text: "#96480F", tile: "#FCE5CE" },
    urine: { text: "#22678A", tile: "#DDEEF6" },
    vomit: { text: "#5E4590", tile: "#ECE4F5" },
    medicine: { text: "#22704B", tile: "#DFEFE2" },
    check: { text: "#875800", tile: "#F7E8C6" },
  },
  night: {
    temperature: { text: "#F5B27A", tile: "#3A2716" },
    urine: { text: "#8DCBE6", tile: "#17303C" },
    vomit: { text: "#C7B3F0", tile: "#2B2340" },
    medicine: { text: "#8FD6AE", tile: "#1B3327" },
    check: { text: "#E8BE62", tile: "#33291A" },
  },
};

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

function vars(c: DvColors, cats: Readonly<Record<CategoryId, CategoryColor>>): string {
  const out: string[] = [];
  for (const [k, v] of Object.entries(c)) out.push(`--dv-${kebab(k)}:${v}`);
  for (const [k, v] of Object.entries(cats)) out.push(`--dv-cat-${k}:${v.text}`, `--dv-cat-${k}-tile:${v.tile}`);
  // Core frame variables (skeleton/ui/styles.ts) read these names.
  out.push(
    `--vk-s2:${c.s2}`,
    `--vk-line:${c.line}`,
    `--vk-line-strong:${c.lineStrong}`,
    `--vk-muted:${c.muted}`,
    `--vk-dock:${c.dock}`,
    `--vk-dock-on:${c.dockOn}`,
    `--vk-dock-shadow:${c.dockShadow}`,
    `--vk-scrim:${c.scrim}`,
    `--vk-toast:${c.toast}`,
    `--vk-on-toast:${c.onToast}`,
    `--vk-toast-btn:${c.toastBtn}`,
    `--vk-on-urgent:${c.onUrgent}`,
    `--vk-urgent-text:${c.urgentText}`,
    `--vk-urgent-tint:${c.urgentTint}`,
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
html[data-vk-theme="dengue-vigil"]{${vars(NIGHT, CATEGORIES.night)}}
html[data-vk-theme="dengue-vigil-day"]{${vars(DAY, CATEGORIES.day)}}
`;
