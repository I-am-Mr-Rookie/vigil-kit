// @vigil/core/ui: Preact primitives and theme helpers. Shell-level props are provisional until the primitive tasks land.
export { AppShell, HelpButton } from "./AppShell.js";
export { AlertBanner, AlertStack, SeverityMark, WhyView } from "./Alerts.js";
export { LogButton, LogSheet, Timer, UndoBar } from "./Log.js";
export { About, DeleteAll, DigitStyleToggle, FirstRun, LanguageToggle } from "./Settings.js";
export { mountApp } from "./mountApp.js";
export { HandoffView, TransferView } from "./Transfer.js";
export { ThemeToggle, THEME_META_KEY } from "./ThemeSwitch.js";
export type { ThemeChoice } from "./ThemeSwitch.js";
export type { MountDeps } from "./mountApp.js";
export { VigilContext, useVigil } from "./context.js";
export type { VigilUi } from "./context.js";
export { applyTheme, contrastRatio, contrastReport, neutralTheme, SEVERITY_SHAPE } from "./theme.js";
export { coreCatalogs, withCore } from "../src/i18n/core.js";
export { loadLangPrefs, saveDigits, saveLang, LANG_META_KEY, DIGITS_META_KEY } from "../src/i18n/prefs.js";
export type { DigitStyle, LangPrefs, MetaStore } from "../src/i18n/prefs.js";
export type { ThemeTokens } from "../src/theme/tokens.js";
