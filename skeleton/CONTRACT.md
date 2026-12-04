# @vigil/core contract

Status: walking skeleton (SK-A), 2026-12-03. Contract note 2026-12-03 (SK-C, conductor approved, design section 3.11): `@vigil/core/ui` added AlertBanner, AlertStack, SeverityMark, WhyView, LogButton, LogSheet, Timer, UndoBar, FirstRun, About, DeleteAll, LanguageToggle, DigitStyleToggle, contrastRatio, SEVERITY_SHAPE, coreCatalogs, withCore, loadLangPrefs, saveLang, saveDigits and meta key constants; `AppShell` got optional `banner`. `makeFormatter` is real. Core UI strings use keys `core.*`; `mountApp` merges them under app catalogs. The types and signatures are the contract from `.kiro/specs/vigil-skeleton/design.md` section 3. After G2 they are frozen: a change needs conductor approval and one merge that updates both apps. The machine-checked surface is `skeleton/api-surface.snap.txt` (test: `skeleton/test/api-surface.test.ts`).

## Entry points

| Import | Content | Status in SK-A |
|---|---|---|
| `@vigil/core` | Pure core: model, log, rules, dose, handoff, bundle, storage, i18n, demo, `AppConfig`, `Vigil`, constants. No DOM. | Types final. Real: `compareEvents`, `SystemClock`, `FakeClock`, `makeTranslator`, `missingKeys`, `pendingReview`. All other functions throw `not implemented: <name>`. |
| `@vigil/core/ui` | `mountApp`, `AppShell`, `HelpButton`, `applyTheme`, `neutralTheme`, `contrastReport`. | `mountApp` renders theme, shell, first-run placeholder, help panel, service worker. `contrastReport` throws. |
| `@vigil/core/pwa` | `vigilPwa(options)`: Vite plugin. Build time only. | Real. |
| `@vigil/core/testing` | `FakeClock`, `fcRuns()`. | Arbitraries and reference model come with the property tasks. |

Apps import only these four paths. Nothing under `skeleton/src/**` may be imported directly.

## What an app supplies

1. `AppConfig` (`skeleton/src/app/appConfig.ts`): event types, cited rules, catalogs (en, bn), theme, screens, help, first run, scenarios.
2. `index.html` with `<div id="app">` and `src/main.ts` that calls `mountApp(config, root)`.
3. `vite.config.ts` with `base: "./"`, the Preact JSX settings, and `vigilPwa({ appId, name, shortName, themeColor, backgroundColor, icons })`. Icons are files in the app's `public/` folder.
4. Build script `vite build --configLoader runner` (needed so the config can import the TypeScript plugin from the workspace).

Copy `apps/witching-hour` for a working example.

## Additions to the design contract made in SK-A

| Item | Reason |
|---|---|
| `HelpConfig` and `FirstRunConfig` got concrete shapes (design left them open). `HelpConfig.numbers` is empty unless verified on an official source; then `fallbackKey` shows. | `AppShell` must render the always-visible help button and panel. |
| `AppShell` props are `config`, `t`, `children`, `onUpdate`. Provisional: the design's `vigil`, `watchId`, `helpSlot` props arrive with the primitive tasks. | `createVigil` is not implemented yet. |
| `mountApp` does not yet open storage or create `Vigil`. | Same. |
| `ThemeTokens` lives in `src/theme/tokens.ts` (pure type), re-exported from `@vigil/core` and `@vigil/core/ui`. | `AppConfig` needs it without importing DOM code. |
| `Lang`, `Formatter` live in `src/time/format.ts`; `Catalogs` type added. | Avoids a cycle between `i18n` and `time`. |

## Service worker and hosting

- `sw.js` precaches every emitted file, serves cache first, falls back to `index.html` for navigation. The cache name hashes the file list, so a new build installs a new worker. The new worker waits; the shell shows "Update ready" and `skip-waiting` applies it, then the page reloads.
- `tools/serve/server.mjs <dist>`: `PORT` env, `/healthz` returns 200, `/assets/*` is `immutable` for one year, everything else is `no-cache`, gzip when accepted, index fallback for extensionless paths.

## Rules for skeleton code

No app vocabulary, no clinical numbers, numeric constants only in `src/constants.ts`, no `any`, no `@ts-ignore`, no `as unknown as`, no `Date.now()`, no `Math.random()` (ESLint enforces the last four; the vocabulary and number check is SK-03).

## Contract note 2026-12-03 (SK-D, rules and dose)

loadRules, evaluate, plansOf, checkDose, doseViolations and the facade methods savePlan, logDose, cknowledge, setCaregiverParam, snapshot, watch\$ are real. Types changed (design 3.14, R16.4 and R16.5, already accepted): elapsed.event may be a list of selectors; checklist got optional ield (default nswers), nswers (ool lists checked ids, 	ri maps id to yes, 
o or unsure) and match. Caregiver rule parameters are minutes. A core.ack event carries { alertId }; a core.dose event carries { planId, override?: { reason } }. Core raises urgent alerts with rule id core.dose.violation (citation source caregiver-plan). Snapshot: skeleton/api-surface.snap.txt. 	esting/reference.ts is internal to tests and not exported.

## Contract note 2026-12-03 (SK-F, mountApp)

mountApp(config, root, deps?) is real. It opens the IndexedDB store (memory store if IndexedDB is missing or fails), creates the Vigil with SystemClock, restores language and digit prefs, creates the first watch, and renders the shell. The optional third argument MountDeps { store?, clock? } is for tests only; apps pass two arguments.

Shell: first run (once, then meta `core.firstrun.done`), tab row (Home, each `extraTabs` entry, Settings), alert stack from `watch$` with Got it and Why, `WhyView`, undo bar after every `vigil.log` or `vigil.logDose` made by a screen, help button on every screen (also during first run), "Ready to use without internet" notice, "Update ready" button, Settings (language, digits, About, Delete all; delete ends in first run with a fresh watch). The Home tab renders `screens.signature(ctx)` then `screens.home(ctx)`. Slots left for SK-E: handoff and transfer views are not mounted yet.

For screens: the `ScreenContext` argument holds `vigil`, `snapshot`, `t`, `fmt`, `lang`. Nested components can call `useVigil()` (exported from `@vigil/core/ui` with `VigilContext` and type `VigilUi`): `{ vigil, watchId, t, fmt, lang, digits }`. Use the `vigil` you are handed, not another one, so the undo bar sees your logs. `go(tabId)` opens a tab; for a dock tab it is a dock move (no Back chip). `openHelp()` (set when the app has a frame) opens the help page, as the urgent action does. An app that sets `help.screen` draws the whole help page itself (keep `aria-labelledby="vk-help-title"`; call `onClose` to leave, `onLink(tabId)` to open a tab).

Additive changes: `AppShell` props `notice` and `nav`; `registerServiceWorker(onWaiting, onReady?)`; core catalog keys `core.watch.default`, `core.nav.home`, `core.nav.settings`, `core.settings.about`, `core.offline.ready` (Bangla draft). API snapshot updated.
## Contract note 2026-12-03 (SK-E, merge, bundle, handoff)

mergeLogs, canonicalJson, exportBundle, encodeBundle, decodeBundle, planImport, buildHandoff, renderHandoffText and the facade methods handoff, confirmHandoff, exportBundle, importBundle, lastReceivedFrom are real. Additions: AppConfig.handoffExtras (type HandoffExtras, design 3.14; errors are caught, lines omitted), HandoffSummary.extraLines (optional, set by the facade). decodeBundle checks malformed, schema, then integrity; wrong_app is checked by importBundle. Import refuses a reused event id with different content (code integrity) before any write. New core catalog keys core.handoff.* (Bangla draft). Snapshot updated.

## Contract note 2026-12-03 (SK-G, shell extras)

Additive, all optional. HelpConfig.extras: help entries that link to an app tab (tabId) or draw an app component (render(ctx)). AppConfig.shell { handoff, transfer }: mounts core HandoffView and TransferView as tabs. AppConfig.themes with keys day and night: the shell adds a Screen toggle in the bottom bar, saves the choice (meta core.theme), and defaults to the device light/dark preference. UndoBar takes optional fmt, so the countdown uses Bangla digits. AppShell props helpCtx, onHelpLink, barExtra. New exports: HandoffView, TransferView, ThemeToggle, THEME_META_KEY, type ThemeChoice. New catalog keys core.theme.*, core.nav.handoff, core.nav.transfer, core.handoff.confirm(ed), core.transfer.* (Bangla draft). The shell renders AlertStack and UndoBar once; apps must not render their own. PlanForm and DoseSheet are not core components; apps keep their own.

## Contract note 2026-12-03 (SK-I, shell fixes)

No signature changes; API snapshot unchanged. AlertBanner shows a seen non-urgent alert as one expandable line (urgent never collapses; a change of severity or state shows it in full again). Tab row is a `nav.vk-nav` grid of `vk-tab` buttons with a hand-made icon above the label. AppShell publishes `--vk-nav-h`, `--vk-bar-h`, `--vk-notice-h` and `.vk-main` pads by them. TransferView uses `vk-col` spacing. First run writes `core.firstrun.done` before it closes (F4).

SK-J additive (multi-subject): a Watch is one person being watched. `AppConfig.shell.subjects` (default off) mounts chips (name plus severity shape and word, 56 px), keeps every other person's alerts on screen under their name, adds rename and remove in Settings, exports all people in a bundle, and adds `HandoffSummary.others`. `Vigil` gains `renameWatch`, `deleteWatch`, `alertsAll`, `alertsAll$`; `EventStore` gains `deleteWatch`; new type `SubjectAlerts`; meta key `core.subject.selected`; catalog keys `core.subject.*` and `core.handoff.others`. Single-subject apps are unchanged. API snapshot updated.

## Contract note 2026-12-03 (SK-UPD, update prompt)

No public signature changes. Rule: an update prompt never interrupts an open sheet, form or help panel. mountApp holds the update (and offline-ready) notice with whenIdle until none is open. The update button appears only if a service worker already controlled the page at load (hadController is read before register(), not at the statechange); a first install only sets offline-ready. This fixes WebKit, which fires installed after clients.claim().

## Contract note 2026-12-03 19:10 (UI2-03, UI v2 Run A: frame, dock, urgent pill, sheet, toast, top bar)

Additive; one merge updates both apps (build-system rule after G2). `AppConfig.ui?: UiConfig` (optional, so older configs still type-check): `dock` (exactly 4 `DockItem`s, the last has id "more"), `more` (`MoreRow`s with a `UiTarget`: an app tab, a core view `settings | handoff | transfer | about | subjects`, or an `href`), `urgent` (`variant: "filled" | "ring"`, glyph, `bilingual`), `glyphs` (stroke path data), `wordmark`, `topRight`, `topBelow` (each gets a `TopBarContext { lang, t, setLang, ctx }`), `settings` (app controls at the top of core Settings). With `ui` set, the shell renders `Frame` (the page is the one scroll region), `TopBar` (wordmark, or a Back chip "More" on screens opened from More), the banner, main, `MoreSheet`, one `Toast` (or the update / offline notice in the same place) and a fixed dock bar with `Dock` and `UrgentPill`. Settings, Handoff and Transfer are core targets reached through More (skeleton R11.6); the theme toggle moves into Settings. Without `ui` the old tab bar renders (skeleton tests only). Geometry lives in `src/constants.ts` (`FRAME_WIDE`, `FRAME_NARROW`, `DOCK_ITEM_COUNT`, `SHEET_*`, `TOAST_RING_R`); colours are theme variables with optional app tokens (`--vk-dock`, `--vk-line`, `--vk-toast`, `--vk-toast-arc`, ...). Z-order: scrim 40, sheet 41, toast 45, dock bar 50. New exports from `@vigil/core/ui`: `Frame`, `TopBar`, `BackChip`, `Glyph`, `FALLBACK_GLYPHS`, `frameMetrics`, `Dock`, `UrgentPill`, `dockProblems`, `MORE_ID`, `Sheet`, `MoreSheet`, `prefersReducedMotion`, `Toast`, `Notice`, `ringRemaining`; types `UiConfig`, `UiTarget`, `DockItem`, `MoreRow`, `UrgentPillConfig`, `TopBarContext` from `@vigil/core`. `HelpPanel` is now exported from `AppShell.tsx` (internal). `applyTheme` also sets `data-vk-theme` on the root. Core catalog keys `core.nav.main`, `core.nav.backTo`, `core.toast.logged`, `core.toast.entry` (Bangla draft). The undo window (`UNDO_WINDOW_MS`, 10 s) is unchanged. API snapshot updated.

UI2-04 (Run B), additive: `Digits`, `digitCells`, `graphemes`, `truncateGraphemes`, `DIGIT_BOX_EM` (fixed-width digit boxes, P-U2-7); `autoTheme`, `localMinutes`, `resolveTheme`, `devicePrefersDark`, `applyThemeFaded`, `THEME_FADE_MS`, type `ThemeMode`; `ThemeChoice` gains `"auto"` and is the default when nothing is saved; `ThemeChoiceField` is the Settings control. `loadThemeChoice(meta)` no longer takes the window. Core catalog key `core.theme.auto`. One merge: both apps still build; only one app offers two themes today.
