import type { AppConfig } from "../src/app/appConfig.js";
import type { Translate } from "../src/i18n/catalog.js";
import type { MetaStore } from "../src/i18n/prefs.js";
import type { ThemeTokens } from "../src/theme/tokens.js";
import { FALLBACK_GLYPHS, Glyph } from "./Frame.js";
import { autoTheme, type ThemeMode } from "./theme.js";

export const THEME_META_KEY = "core.theme";
/** What the caregiver picked. "auto" follows the device scheme and the local time (default). */
export type ThemeChoice = ThemeMode | "auto";
const CHOICES: readonly ThemeChoice[] = ["day", "night", "auto"];

/** True when the app offers both a "day" and a "night" theme in `AppConfig.themes`. */
export const hasThemeChoice = (c: AppConfig): boolean => c.themes?.day !== undefined && c.themes.night !== undefined;

/** The saved choice, else Auto. */
export async function loadThemeChoice(meta: MetaStore): Promise<ThemeChoice> {
  const saved = await meta.getMeta<string>(THEME_META_KEY);
  return saved === "day" || saved === "night" ? saved : "auto";
}

/** Day or night for a choice. Only Auto reads the device scheme and the local time. */
export function resolveTheme(choice: ThemeChoice, prefersDark: boolean, minutes: number): ThemeMode {
  return choice === "auto" ? autoTheme(prefersDark, minutes) : choice;
}

/** True when the device asks for a dark scheme. */
export const devicePrefersDark = (win: { matchMedia?: Window["matchMedia"] }): boolean =>
  win.matchMedia?.("(prefers-color-scheme: dark)").matches === true;

export function themeFor(c: AppConfig, mode: ThemeMode): ThemeTokens {
  return c.themes?.[mode] ?? c.theme;
}

/** One button in the legacy bottom bar. Cycles Auto, Day, Night; names the choice it switches to. */
export function ThemeToggle(props: { choice: ThemeChoice; t: Translate; onChange: (c: ThemeChoice) => void }) {
  const next: ThemeChoice = CHOICES[(CHOICES.indexOf(props.choice) + 1) % CHOICES.length] ?? "auto";
  return (
    <button type="button" class="vk-btn" onClick={() => props.onChange(next)}>
      {props.t("core.theme.label")}: {props.t(`core.theme.${next}`)}
    </button>
  );
}

/** Settings choice: Day, Night or Auto, as one segmented group. */
export function ThemeChoiceField(props: { choice: ThemeChoice; t: Translate; onChange: (c: ThemeChoice) => void; hints?: Readonly<Partial<Record<ThemeChoice, string>>> | undefined }) {
  return (
    <fieldset class="vk-field">
      <legend>{props.t("core.theme.label")}</legend>
      <div class="vk-row">
        {CHOICES.map((c) => (
          <button key={c} type="button" class="vk-btn" aria-pressed={props.choice === c} onClick={() => props.onChange(c)}>
            <span class="vk-choice-text">
              <span class="vk-choice-label">{props.t(`core.theme.${c}`)}</span>
              {props.hints?.[c] === undefined ? null : <span class="vk-choice-hint">{props.hints[c]}</span>}
            </span>
            {c === props.choice ? <Glyph d={FALLBACK_GLYPHS["tick"]} size={20} class="vk-choice-tick" /> : null}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
