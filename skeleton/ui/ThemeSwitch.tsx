import type { AppConfig } from "../src/app/appConfig.js";
import type { Translate } from "../src/i18n/catalog.js";
import type { MetaStore } from "../src/i18n/prefs.js";
import type { ThemeTokens } from "../src/theme/tokens.js";

export const THEME_META_KEY = "core.theme";
export type ThemeChoice = "day" | "night";

/** True when the app offers both a "day" and a "night" theme in `AppConfig.themes`. */
export const hasThemeChoice = (c: AppConfig): boolean => c.themes?.day !== undefined && c.themes.night !== undefined;

/** Saved choice, else the device preference, else night. */
export async function loadThemeChoice(meta: MetaStore, win: { matchMedia?: Window["matchMedia"] }): Promise<ThemeChoice> {
  const saved = await meta.getMeta<string>(THEME_META_KEY);
  if (saved === "day" || saved === "night") return saved;
  return win.matchMedia?.("(prefers-color-scheme: light)").matches === true ? "day" : "night";
}

export function themeFor(c: AppConfig, choice: ThemeChoice): ThemeTokens {
  return c.themes?.[choice] ?? c.theme;
}

/** One button in the bottom bar. Names the theme it switches to; the label is text, not colour. */
export function ThemeToggle(props: { choice: ThemeChoice; t: Translate; onChange: (c: ThemeChoice) => void }) {
  const next: ThemeChoice = props.choice === "day" ? "night" : "day";
  return (
    <button type="button" class="vk-btn" onClick={() => props.onChange(next)}>
      {props.t("core.theme.label")}: {props.t(`core.theme.${next}`)}
    </button>
  );
}
