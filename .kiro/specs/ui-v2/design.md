# Design: UI v2

Status: written by Kiro (task UI2-02, 2026-12-03) from `requirements.md` in this folder and `docs/design/ui-v2/DESIGN-SPEC.md`. Requirement ids are `U2-Rn`; properties are `P-U2-n`; tasks are `U2-<run><nn>` in `tasks.md`. Skeleton ids (R11.6, R16.6) are in `.kiro/specs/vigil-skeleton/`.

## 1. Shape of the change

UI v2 is a presentation change on top of the frozen skeleton contract. It adds shared frame components to `/skeleton/ui`, moves both apps onto them, gives Dengue Vigil a new look and its Today screen, and gives both apps a home page at `/` with the tool on its own route.

Boundaries (structure steering, unchanged):

- `/skeleton` stays domain-agnostic. The skeleton vocabulary check (`tools/checks/skeleton.mjs`, `forbidden-words.json`) bans words such as hospital, fever, temperature, bottle, feed, diaper and baby inside `/skeleton`. So the skeleton components take every label, icon and color from the app. The Urgent_Pill is `UrgentPill`, its icon is an app glyph id, and its text comes from app catalog keys. The DESIGN-SPEC icon list (section 3.3) is drawn in each app's glyph table (`theme.glyphs`, skeleton design 3.11 already makes glyphs app-owned). Only neutral glyphs (back, chevron, more, tick, plus, list, gear, book, person, phone, card, clock, send, handoff, install, offline, moon) may live in the skeleton's fallback set.
- No clinical number enters `/skeleton`. Formulas that use clinical-looking constants (the 96 h gauge span, the 60 h timeline floor, the 6 h ghost span) live in the apps. The skeleton only provides neutral geometry helpers (`arcPoint(cx, cy, r, share)`, `clamp`, `smoothstep`) if they are needed by both apps.
- Apps use the skeleton through its public interface. After G2 any interface change needs conductor approval and the same merge must update both apps and `skeleton/api-surface.snap.txt` (build-system steering). Run A is that merge.

## 2. Skeleton components (`/skeleton/ui`)

New files, each a Preact component with props only (no app imports):

| Component | File | Req | Notes |
|---|---|---|---|
| `Frame` | `ui/Frame.tsx` | U2-R8 | One scroll region (the document). Sets CSS variables for gutter (16, 12 below 380 px), block gap 12, bottom padding `calc(120px + env(safe-area-inset-bottom))`. Replaces the current one-screen shell where only content scrolls (DECISIONS 2026-12-03 08:55); sheets now sit in a portal above the scrim, so the old reason for an in-flow dock (sticky bars covering sheet controls) no longer applies. |
| `TopBar` | `ui/TopBar.tsx` | U2-R15 | Props: `left` (wordmark node or `{ backLabel, onBack }`), `right` node, `floating: boolean` (absolute over an illustration, glass chips). Height 60 + `safe-area-inset-top`, 52 at 360 x 640. |
| `Dock` | `ui/Dock.tsx` | U2-R9, skeleton R11.6 | Props: `items` (exactly 4: `{ id, labelKey, glyph }`, the last is always More), `active` id or `null`, `onPick(id)`. `nav aria-label="Main"`, `aria-current="page"` on the active item. Throws in dev and fails a unit test if `items.length !== 4`. |
| `UrgentPill` | `ui/UrgentPill.tsx` | U2-R10, skeleton R16.6 | Props: `variant: "filled" | "ring"`, `glyph`, `line1Key`, `line2Key?`, `current: boolean`, `alertOpen: boolean`, `onPress`. Rendered in the same fixed bar as the Dock, in a layer with a z-index above `Sheet` and its scrim. Width rules per U2-R10 by CSS container width (`< 380 px` drops the icon). |
| `Sheet` | `ui/Sheet.tsx` | U2-R11 | Portal into a `#vk-layer` element placed under the dock bar in z-order. Focus trap, returns focus to the opener, closes on scrim tap, Escape or Back (`popstate`), and a downward drag of more than 64 px. Header slot: icon tile, H2, small line, right control. |
| `Toast` | `ui/Toast.tsx` | U2-R12 | Replaces `UndoBar`'s visuals; keeps its props (`event`, `onUndo`, `onExpire`) and the existing undo window. The countdown ring is an SVG circle (r 12.5, stroke 2.5) whose `stroke-dashoffset` follows `ringRemaining(t0, now, window)` (P-U2-18), animated with a `linear` WAAPI animation, or text only under Reduced_Motion. `role="status"`. |
| `MoreSheet` | `ui/MoreSheet.tsx` | U2-R39, U2-R47 | A `Sheet` of `Row`s from `AppConfig.ui.more`. |
| Controls | `ui/controls.tsx` | U2-R13 | `PrimaryButton`, `SecondaryButton`, `Chip` (with `glass`), `Segmented`, `Row`, `WhenRow`, `ChoiceRow` (the interval chips; no preselection allowed: the prop type has no `default`). |
| `AlertCard` | `ui/Alerts.tsx` (extended) | U2-R14 | Shape plus word marks: square, triangle, circle. Keeps `AlertStack` ordering (urgent, due, then notes below content). |
| `Breather` | `ui/Breather.tsx` | U2-R16 | Slots: character, title, body, card, up to 3 badges, primary button. |
| `Loader` | `ui/Loader.tsx` | U2-R17 | Two-eye loader; the eye drawing is an app slot. |
| `Digits` | `ui/Digits.tsx` | U2-R4.4, P-U2-7 | Splits a formatted string into grapheme clusters with `Intl.Segmenter`; every digit (Latin 0-9 or Bangla ০-৯) goes in an inline-block box of width `0.62em`, centered; separators and units pass through. Latin-only strings may use `tabular-nums` instead. |
| Motion | `ui/motion.ts` | U2-R49 | Section 5. |
| Router | `ui/router.ts` | U2-R54 to U2-R56 | Section 4. |
| Theme mode | `ui/theme.ts` (extended) | U2-R6 | `ThemeChoice` gains `"auto"`; `autoTheme(prefersDark, localMinutes)` (P-U2-11); a 60 s interval plus `visibilitychange` re-evaluates; the swap uses a 400 ms crossfade through `motion.ts`. |

`AppConfig` gains one optional block, so older configs still type-check during the switch:

```ts
readonly ui?: {
  readonly dock: readonly [DockItem, DockItem, DockItem, DockItem];   // last item id "more"
  readonly more: readonly MoreRow[];      // { id, labelKey, subtitleKey, glyph, tone?, target }
  readonly urgent: UrgentPillConfig;      // variant, glyph, line keys, target view id
  readonly wordmark: (ctx: { lang: Lang }) => VNode;
  readonly routes: AppRoutes;             // section 4
  readonly home: (ctx: HomeContext) => VNode;   // the `/` page
  readonly notesInScreen?: boolean;       // opt-in: Today draws note-level alerts itself, below its main content (ScreenContext.notes); App leaves them out of the top alert stack. Dengue Vigil sets it (Koushik's decision 2026-12-04)
};
type Target = { kind: "tab"; id: string } | { kind: "core"; id: "settings" | "handoff" | "transfer" | "about" | "subjects" } | { kind: "sheet"; id: string } | { kind: "route"; path: string };
```

`App.tsx` keeps its view state machine. With `config.ui` set it renders `Frame` + `TopBar` + body + `Dock` + `UrgentPill` + `#vk-layer` instead of the tab `nav`; every existing tab id stays a valid `Target`, which is how U2-R1 (nothing unreachable) holds while screens are redesigned one by one. The core Settings, Handoff and Transfer views move from tabs to `core` targets reached from More (skeleton R11.6). Without `config.ui` the old tab bar still renders (used only by skeleton tests).

The help panel (`HelpConfig`) stays the content of the urgent target, so dengue-vigil R9 and witching-hour R5 content does not move.

## 3. How the two apps use the skeleton

### Dengue Vigil

| Dock item | Target until its redesign lands | Target after |
|---|---|---|
| Today (`dv.nav.today`, glyph today) | `home` tab (current home + signature) | DV-S3 to DV-S6 (Run C) |
| Check (`dv.nav.check`, glyph check) | `signs` tab (current check) | DV-S7 (Run G) |
| Log (`dv.nav.log`, glyph log) | a Log tab listing the existing quick-log buttons (urine, vomit, vomit with blood, temperature, fever break) | DV-S8 (Run D) |
| More (`dv.nav.more`) | interim More_Sheet: Medicines (`meds` tab), Clinic card (`card` tab), Patients (`core:subjects`), Handoff, Transfer, Settings, About and sources | DV-S12 rows (Run D) |

Urgent_Pill: `variant "filled"`, glyph hospital (app glyph), `line1Key`/`line2Key` from the current language and the other one (U2-R10.2). Target: the existing Go_Now help panel, later DV-S9 (Run G) with T4.

Today view model (`apps/dengue-vigil/src/logic/today.ts`, pure, Run C) computes from the snapshot and the clock: `phase` (`before` / `open-no-interval` / `open` / `due`), `elapsedMs`, `arcShare` (P-U2-1), `spark` (P-U2-2), `oilWidth` (P-U2-3), `timeline` (P-U2-4), `nextCheckMin` (P-U2-10), `lastCompleteCheckAt`, the tiles, and `tokens` (the color token names the view uses; P-U2-9 compares them). Components only draw it. Constants (96 h gauge span, 0.15 floor, 60 h and 12 h timeline values) live in `src/data/constants.ts` with a "visual only, no clinical meaning" comment, like `GHOST` in WH.

`sign_check` data (Run C, U2-R31.6): add fields `no` (checklist over the same item ids) and `complete` (flag). Projection `lastCompleteCheck(events)` returns the latest unvoided `sign_check` with `complete: true`. Legacy events (logged before UI v2, no `complete` field) count as complete only when `answers` is empty: a legacy check with any flagged item was an interrupted path to Go_Now. This errs toward prompting a new check sooner. Until DV-S7 lands (Run G), the existing check's Save writes `complete: true` with `no` = every enabled item that was not flagged (the existing screen's implicit No), and an immediate Yes or Not sure path writes `complete: false`.

### Witching Hour

| Dock item | Target until redesign | Target after |
|---|---|---|
| Tonight (`wh.nav.tonight`) | `home` tab (current Home + Ghost) | WH-S3 (Run H) |
| Night (`wh.nav.night`) | the existing night list or log view | WH-S5 (Run K) |
| Medicine (`wh.nav.medicine`) | the existing medicine tab and `PlanForm` | WH-S6 (Run K) |
| More | interim More_Sheet: Changing of the guard (handoff), Crying, Temperature, Transfer, Settings (birth date), About, Demo night | WH-S8 rows (Run D) |

Urgent_Pill: `variant "ring"`, glyph help, "Get help / now", `alertOpen` from the snapshot's open urgent alerts (fill `urgent-tint`). Target: the existing Get_Help_Now panel, later WH-S7 (Run K).

`ghostPresence` (`src/domain/ghost.ts`) currently returns the linear `floor + (1 - floor) * f`. Witching-hour design 7 and DESIGN-SPEC 5.5 both specify `smooth(f)`. Run E fixes the code to match the spec (P-U2-6; P-WH-2 still holds because smoothstep is monotone and continuous). `dialAngle` and dial layout live in `src/domain/dial.ts` (P-U2-5).

## 4. Routes, PWA and the service worker

**Decision: `base: "/"`, one HTML document per app, client-side routes.** Logged in DECISIONS 2026-12-03 16:07.

| | `base: "/"` (chosen) | Vite multi-page |
|---|---|---|
| T7 (home to Today) and T1 | Same-document View Transitions, as DESIGN-SPEC 7.1 asks | Home to tool is a cross-document navigation; needs `@view-transition` navigation support, missing in Firefox and older WebKit |
| Hosting | `tools/serve/server.mjs` already serves `index.html` for every extensionless path | Works without fallback |
| Offline | One HTML in the precache, served for every navigation | One HTML per route to precache |
| JS budget | Home page loads the app bundle (inside the 200 KB cap) | Home page could load less |
| Reversal | Switch to multi-page entries; the route table below stays | |

Route table per app (`AppRoutes`, data in each app's `config.ts`):

| App | Path | Mounts |
|---|---|---|
| DV | `/` | home (DV-S1; DV-S2 at ≥ 1024) |
| DV | `/watch/` | tool, IndexedDB store |
| DV | `/demo/` | tool, memory store, Demo label (current `mountDemo`) |
| DV | `/hospital/` (P1) | DV-S9 as a page |
| DV | `/sources/` (P1) | registry viewer |
| WH | `/` | home (WH-S1; WH-S2 at ≥ 1024) |
| WH | `/tonight/` | tool |
| WH | `/demo/` | demo night (current `?demo=1` path) |

`resolveRoute(url, { standalone }, routes)` is pure and returns `{ render: routeId }` or `{ redirect: href }` (P-U2-17):

1. DV `/` with `lang=en` or `lang=bn` → `/watch/?lang=…` (keeps other params).
2. DV `/` with `demo` (any value), WH `/` with `demo=1` → `/demo/` (hash kept).
3. `/` in `display-mode: standalone` → the tool route.
4. A path not in the table → `/`.
5. Otherwise render the matching route. Trailing slash added (`/watch` → `/watch/`).

Redirects use `history.replaceState` before first paint, so Back never returns to the old URL. Inside the tool, dock and sheet changes push no history entries except sheets (one entry so Back closes them, U2-R11.5).

PWA plugin (`skeleton/pwa/index.ts`) changes: `start_url` from a new `startUrl` option (DV `/watch/`, WH `/tonight/`), `scope: "/"`, absolute precache paths (`/index.html`, `/assets/…`, fonts, icons, manifest), and the SW navigation fallback becomes `caches.match("/index.html")`. The cache name gets a new version so the old `./`-relative cache is dropped on activate. `/healthz` stays in `server.mjs`, untouched. The update flow (`registerSw.ts`, SK-UPD fix) is unchanged.

## 5. Motion engine (`skeleton/ui/motion.ts`)

- Tokens exported as constants: `EASE_PUSH = "cubic-bezier(0.2, 0.8, 0.2, 1)"`, `EASE_POP = "cubic-bezier(0.34, 1.56, 0.64, 1)"`, `EASE_FADE = "cubic-bezier(0.4, 0, 0.2, 1)"`, `linear`.
- `runTransition(spec, update)`: `spec` is a declarative list of tracks (`{ target: "A" | "B" | name, from, to, start, end, easing }`) taken from DESIGN-SPEC 7.2 tables (one data file per app for T2, T3, T6, T7, T8; T1, T4, T5 shared in the skeleton because they are app-neutral).
  1. Reduced_Motion (`matchMedia("(prefers-reduced-motion: reduce)")`) → call `update()` synchronously; no animation objects are created (P-U2-16).
  2. `document.startViewTransition` exists → wrap `update` in it; tracks become WAAPI animations on `::view-transition-old(root)`, `::view-transition-new(root)` and named groups (`go-now`, `room`). The Dock bar and the urgent layer get `view-transition-name: vk-dock` with `animation: none`, so they never move (U2-R49.4).
  3. Else → run `update()`, then the same tracks as WAAPI animations on the live elements.
  4. Else → instant.
- Interrupt: a capturing `pointerdown` during a running transition calls `finish()` on its animations (or `skipTransition()`), then lets the tap through (U2-R49.5).
- Ambient loops are CSS keyframes in each app's stylesheet inside `@media (prefers-reduced-motion: no-preference)`, with `animation-play-state: paused` while `document.hidden` (a root class). They touch only transform and opacity of decorative, `aria-hidden` parts (U2-R53.3).
- Information never depends on motion: the glow (Presence) and the Oil_Gauge are state, rendered on every minute tick with or without motion.
- Test hook for motion parity: e2e calls `document.getAnimations()`, pauses each, sets `currentTime` to the filmstrip times and screenshots. No production code is added for it.

## 6. Themes and tokens

- DV: `theme.ts` exports `dayTheme`, `nightTheme` with the full U2-R3 token set (the skeleton `ThemeTokens.color` keeps its 10 required keys; the extra DV tokens go in an app-level `extra` record applied as CSS variables `--dv-*`). Category colors are a typed table keyed by record type. `contrast.test.ts` checks every U2-R3.3 pair and U2-R7.4 pair with the existing `contrastReport` formula (P-U2-14).
- Settings stores `day | night | auto` under the existing theme meta key; a missing value means `auto` (U2-R6.2).
- WH (Run H): tokens per U2-R7.2, category table per U2-R7.3, Fredoka through `apps/witching-hour/fonts.ts` (one latin woff2).
- Fonts (Run B, Run H): each app's `vite.config.ts` aliases one woff2 per subset, as DS-DV does today; `@font-face` rules in the app CSS; precached by the PWA plugin (it already lists bundle assets). Sizes are reported by `check:size` separately from JS (U2-R61.11).

## 7. Correctness properties

Counts: 1,000 runs in `npm run test:full`, 50 in fast mode (`FC_RUNS`), seeds and shrunk cases printed and saved under the app's `test/regressions/`. Worked examples from DESIGN-SPEC are example tests in the same file.

| Id | Property and examples | Reqs | Test file |
|---|---|---|---|
| P-U2-1 | **Ring arc share.** `arcShare(lastCompleteCheckAt ?? watchStart, now, intervalMin)` equals `min(1, minutes / interval)`; it is in [0, 1], non-decreasing in `now` between Complete_Checks, equal to 1 exactly when `minutes ≥ interval`, and `null` when no Interval is set or the watch is not open. Examples: interval 60, last check 8:42 pm, now 9:24 pm gives 0.70; due gives 1.0; an incomplete check later than the last Complete_Check does not change it. | U2-R19.5, U2-R19.6, U2-R19.9, U2-R31.6, dengue-vigil R14.3 | `apps/dengue-vigil/test/ui2-today.prop.test.ts` |
| P-U2-2 | **Spark position.** `x = 195 + 100 sin(2π a)`, `y = 224 − 100 cos(2π a)`; the point is always on the circle r100 (±1e-9). Example: a = 0.70 gives (99.9, 254.9), which rounds to DESIGN-SPEC's (100, 255). No Spark in the night theme or when the arc is null. | U2-R19.7 | same |
| P-U2-3 | **Retired by U2-R3a (DV revision R2).** **Oil gauge width.** `46 x max(0.15, 1 − h / 96)`; continuous, non-increasing in Elapsed, within [6.9, 46]; 46 before the watch opens. Examples (±0.05): 0 h gives 46; 31.2 h gives 31.1 (exact 31.05); 48 h gives 23; 82 h, 96 h and 200 h give 6.9. | U2-R20.3, dengue-vigil R14.3 | `apps/dengue-vigil/test/ui2-bati.prop.test.ts` |
| P-U2-4 | **Timeline scale.** `S = max(60, e + 12)`; `pos(h) = h / S`. For every e ≥ 0: the now position is < 1 (the line never fills); it is non-decreasing in e; the 24 h and 48 h positions are non-increasing in e. Examples: e = 31.2 gives S = 60, 24 h 40%, 48 h 80%, now 52%; e = 52.3 gives S = 64.3, 24 h 37.3%, 48 h 74.6%, now 81.3% (±0.05 percentage points). | U2-R21.2, U2-R21.7, U2-R30.5 | `apps/dengue-vigil/test/ui2-timeline.prop.test.ts` |
| P-U2-5 | **WH dial angle.** `θ = (270 + 22.5 x hoursSince20:00) mod 360`, with hoursSince20:00 measured from the latest local 20:00 at or before t. For t from 20:00 to 08:00, θ sweeps clockwise from 270 through 0 to 180 and is strictly increasing along that sweep; events outside 20:00 to 08:00 are not drawn. Examples: 20:00 gives 270; 00:00 gives 0; 02:31 gives 56.6 (exact 56.625), point (320.3, 187.5) on r150 (DESIGN-SPEC prints (320.4, 187.6); tolerance 0.25 px, see DECISIONS); 04:00 gives 90; 04:41 gives 105.4; 08:00 gives 180. | U2-R23.3, U2-R23.5 | `apps/witching-hour/test/ui2-dial.prop.test.ts` |
| P-U2-6 | **Ghost presence drives the glow.** `presence = 0.15 + 0.85 x smooth(min(e / 6 h, 1))`, `smooth(x) = x²(3 − 2x)`; continuous, non-decreasing, within [0.15, 1]. Presence changes only the glow radius `70 + 60 x presence` and the glow opacity `(0.18 + 0.62 x presence) x glowA`, plus the candle halo opacity `0.08 + 0.22 x presence`; the ghost drawing never changes. A running feed gives presence 0.15. The glow still updates under reduced motion, with no easing. Examples: 0 gives 0.15; 2 h 10 m gives 0.40 ± 0.01 (exact 0.4025); 3 h gives 0.575; 6 h and 20 h give 1.0. | U2-R22.3 to U2-R22.5, witching-hour R2.2, P-WH-2 | `apps/witching-hour/test/ui2-ghost.prop.test.ts` |
| P-U2-7 | **Bangla digit boxes.** For any string of Latin or Bangla digits and separators, `Digits` emits one fixed box of width 0.62em per digit and passes separators through; two strings with the same pattern of digit and separator positions have equal box layouts, whatever the digits. Example: ১১:১১ and ৮৮:৮৮ give the same layout; e2e measures equal rendered widths in Baloo Da 2 at 46 px. Grapheme clusters are never split. | U2-R4.4, U2-R4.6, U2-R61.8 | `skeleton/test/digits.prop.test.ts`, `tools/e2e/specs/ui2-bangla.spec.mjs` |
| P-U2-8 | **Complete versus incomplete check.** For any sequence of answers over the enabled item ids: `no`, `unsure` and `answers \ unsure` are disjoint; `complete` is true only when every item is in exactly one of them and the check was saved through Save; a check saved by a Yes or Not sure tap always has `complete: false`; `lastCompleteCheck` equals a reference scan over unvoided Complete_Checks; incomplete checks never change `arcShare` or "Last check", but always appear in the Log list and on the clinic card with their answers and times. Legacy events without `complete` count as complete only when `answers` is empty. | U2-R31.5, U2-R31.6, U2-R32.2, dengue-vigil R4.2, R4.3 | `apps/dengue-vigil/test/ui2-check.prop.test.ts` |
| P-U2-9 | **Nothing changes color at 24 h or 48 h; the watch shows while it is open.** For any event history and any two times t1, t2 in the same phase, the Today view model's set of color token names is the same, in particular across e = 24 h and e = 48 h. The watch is shown open exactly while an unvoided Fever_Break exists, at any Elapsed, including past 48 h. | U2-R19.6, U2-R19.10, U2-R30.6, dengue-vigil R3.5, R3.7, R14.3 | `apps/dengue-vigil/test/ui2-today.prop.test.ts` |
| P-U2-10 | **Next-check minutes.** `nextCheckMin = max(0, ceil(interval − minutesSinceLastCheck))`, and the card is in the due state exactly when it is 0. Example: interval 60, 42 min gives 18. | U2-R19.5, U2-R28.4, U2-R30.2 | same |
| P-U2-11 | **Auto theme.** `autoTheme(prefersDark, minutes)` is night when `prefersDark` or `minutes ∈ [1080, 1440) ∪ [0, 360)`, else day. Examples: 17:59 day, 18:00 night, 05:59 night, 06:00 day, any time with prefersDark night. | U2-R6.3 | `skeleton/test/theme-auto.test.ts` |
| P-U2-12 | **Reachability.** For each app, every item in the U2-R1.3 list maps to a target reachable from the Tool_Route in at most 2 taps through the Dock, More_Sheet and screen buttons (a data test over the nav model), and e2e taps each path. | U2-R1, skeleton R11.6 | `apps/*/test/ui2-reach.test.ts`, `tools/e2e/specs/ui2-reach.spec.mjs` |
| P-U2-13 | **Urgent pill everywhere.** On every route, screen and Sheet of both apps, the Urgent_Pill is rendered, visible, not covered (`elementFromPoint` at its center returns it), at least 56 x 56, and one tap opens the urgent target; DV shows both languages. | U2-R10.1, U2-R10.4, U2-R61.5 | `tools/e2e/specs/ui2-urgent.spec.mjs` |
| P-U2-14 | **Contrast pairs.** Every pair in U2-R3.3 and U2-R7.4 meets its threshold (4.5 body, 3.0 large or UI) and is within 0.1 of the listed ratio. | U2-R3.3, U2-R7.4, U2-R61.6 | `apps/*/test/ui2-contrast.test.ts` |
| P-U2-15 | **No pure white; red only where allowed.** No token, SVG fill or CSS color in either app equals `#FFFFFF` / `#FFF` / `white` (case-insensitive); urgent tokens appear only in the components listed in U2-R3.5 (a lint over app source). | U2-R3.5, U2-R3.6, U2-R7.5 | `apps/*/test/ui2-colors.test.ts` |
| P-U2-16 | **Reduced motion.** With `prefers-reduced-motion: reduce`, `document.getAnimations()` is empty after each transition trigger (T1 to T8, theme swap, dock change), no ambient loop is running, and Presence and the Oil_Gauge still show the current values. | U2-R49.3, U2-R53.1, U2-R61.10 | `tools/e2e/specs/ui2-motion.spec.mjs` |
| P-U2-17 | **Route resolver.** `resolveRoute` maps the U2-R55 old links to their targets, keeps the hash and other parameters, sends unknown paths to `/`, sends `/` in standalone to the tool route, adds trailing slashes, and never redirects a route to itself (no loop, at most one redirect). Fast-check over generated paths and queries. | U2-R54, U2-R55, U2-R56.2 | `skeleton/test/router.prop.test.ts` |
| P-U2-18 | **Undo countdown ring.** `ringRemaining(t0, now, window) = clamp(1 − (now − t0) / window, 0, 1)`; 1 at t0, 0 at t0 + window, linear in between, and the window equals the existing undo window. | U2-R12.2, U2-R51.1 | `skeleton/test/toast.test.ts` |
| P-U2-19 | **Timeline degrades.** With Q-001 unverified in a test registry, the timeline view model has no 24 h or 48 h markers and no label line, and its quote id is Q-004. | U2-R21.8, dengue-vigil R3.8 | `apps/dengue-vigil/test/ui2-timeline.prop.test.ts` |
| P-U2-20 | **Dock fits at 360.** At 360 x 640 in English and Bangla, each Dock item is at least 48 x 52 and its label's `scrollWidth ≤ clientWidth` (no truncation); nothing scrolls sideways. | U2-R9.4, U2-R61.4 | `tools/e2e/specs/ui2-layout.spec.mjs` |

Traceability: every requirement with a number or formula has a property above; layout requirements without a formula are checked by the e2e layout spec (`ui2-layout.spec.mjs`: U2-R29.3, U2-R42.8, U2-R61.4, U2-R61.7), visual parity (U2-R61.2) and motion parity (U2-R61.3).

## 8. Testing and evidence

- Unit and property tests as in section 7, inside the existing Vitest setup.
- E2E (`tools/e2e/specs/ui2-*.spec.mjs`) in Chromium and WebKit against the local build and the live URLs (`npm run e2e`, `npm run e2e:live`), including offline reload of every route and network silence.
- Visual parity: `tools/e2e/compare.mjs` takes each screen at its PNG size and writes `docs/design/ui-v2/compare/{id}.png` (live shot left, PNG right). Motion parity writes `compare/film-T{n}.png`.
- The critic scores the comparisons (U2-R61.2) at G7.

## 9. Decisions

| Decision | Alternatives | Reason |
|---|---|---|
| `base: "/"` single document per app | Vite multi-page | Same-document transitions (T7), existing server fallback, one precached HTML (section 4) |
| Skeleton components take every label and icon from the app | Skeleton ships the DESIGN-SPEC icon set | The skeleton vocabulary check bans hospital, fever, bottle, diaper and similar words in `/skeleton` |
| Legacy `sign_check` without `complete` counts as complete only if nothing was flagged | Treat all legacy checks as complete | Errs toward prompting a new check |
| Interim Save writes `complete: true` with implicit No | Wait for DV-S7 | The P0 Ring needs Complete_Checks before the P1 check redesign lands |
| Fix `ghostPresence` to smoothstep | Keep linear code | WH design 7 and DESIGN-SPEC 5.5 agree; the code diverged |
| Loop period means the full cycle; WH candle 1.5 s alternate, dozing z 4 px | DESIGN-SPEC 1.4 s and 8 px | Steering limits (3 s, 4 px) beat DESIGN-SPEC |

## Kiro review log

Format: `date time (Asia/Dhaka) | section | change | why | impact`.

2026-12-03 16:07 | all | Created (task UI2-02): skeleton component architecture, app mappings, routes and service worker, motion engine, 20 correctness properties traced to requirements. | UI v2, Koushik's decision 2026-12-03. | tasks.md Runs A to L.
2026-12-04 07:55 | ui.notesInScreen | Documented the opt-in flag in the AppConfig ui block. Note-level alerts stay on Today below the main content; they do not move to More. | Koushik's decision 2026-12-04. | None; code shipped in UI2-06.
2026-12-04 12:00 | P-U2-6, Ghost | PENDING S2 resolved: Presence now drives the glow radius and opacity (and the candle halo), not the body opacity; same formula and worked values. The ghost is `assets/wh/ghost.svg`. | Koushik's decision 2026-12-04 (WH-REVISION.md section 4). | `apps/witching-hour/test/ui2-ghost.prop.test.ts` checks the glow; U2-R22 rewritten.
