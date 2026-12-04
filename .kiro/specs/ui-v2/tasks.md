# Tasks: UI v2

Status: plan by Kiro (task UI2-02), 2026-12-03. Requirement ids (`U2-Rn`) are in `requirements.md`; properties (`P-U2-n`) and the architecture are in `design.md`. DESIGN-SPEC is `docs/design/ui-v2/DESIGN-SPEC.md`; PNGs are in `docs/design/ui-v2/screens/`, filmstrips in `docs/design/ui-v2/motion/`. "12.n" is acceptance check n of DESIGN-SPEC section 12 (U2-R61.n).

Legend: **P0/P1/P2** as assigned by DESIGN-SPEC section 1. Tasks are grouped into numbered **runs**. Each run is one PR with green CI that can ship on its own, in this order. A run's PR passes the merge gate (typecheck, unit and property tests, citation check, copy lint, skeleton vocabulary check, both apps build, e2e smoke of each app touched) and keeps U2-R1 true: every existing action stays reachable in at most two taps. "Dep" lists tasks that must be done first.

Every task ends with: fast tests pass, a devlog entry, and the evidence its acceptance names in the PR. Open the PNG or filmstrip named in a task before building that screen.

Deadline: P0 (Runs A to F) green on live by 2026-12-04 15:00, or apply the fallback (U2-R2). Everything stops at the G7 freeze, 2026-12-04 18:00.

## Run A (P0): skeleton frame, dock, urgent pill, sheet, toast, top bar; both apps switched

- [x] **U2-A01 P0** `Frame` (SK-1) and `TopBar` (SK-8) in `skeleton/ui`. Dep: none. Req: U2-R8, U2-R15. DESIGN-SPEC: 4 SK-1, SK-8. PNG: `dv-today.png`, `dv-check.png`, `wh-tonight-s.png`. Acceptance: unit tests for gutter and padding variables; no horizontal scroll at 360 (12.4); Back chip label prop.
- [x] **U2-A02 P0** `Dock` (SK-2) with exactly 4 items and `MoreSheet` host. Dep: U2-A01. Req: U2-R9, skeleton R11.6. DESIGN-SPEC: 4 SK-2. PNG: `dv-today.png`, `dv-today-s.png`, `wh-tonight.png`, `wh-tonight-s.png`. Prop: P-U2-20. Acceptance: `nav aria-label="Main"`, `aria-current`; items at least 48 x 56 (48 x 52 at 360 x 640) (12.7); labels not truncated in English and Bangla at 360 (12.4).
- [x] **U2-A03 P0** `UrgentPill` (SK-3), filled and ring variants, z-order above every sheet and scrim. Dep: U2-A01. Req: U2-R10, skeleton R16.6. DESIGN-SPEC: 4 SK-3. PNG: `dv-today.png`, `dv-today-bn.png`, `dv-today-s.png`, `wh-tonight.png`, `wh-help.png`. Prop: P-U2-13. Acceptance: at least 56 x 56; opens offline in under 1 s; DV shows both languages (12.5); below 380 px the DV icon drops.
- [x] **U2-A04 P0** `Sheet` (SK-4): portal layer, scrim under the dock bar, focus in and back, close on scrim, Back and swipe down. Dep: U2-A01. Req: U2-R11. DESIGN-SPEC: 4 SK-4. PNG: `dv-more.png`, `wh-more.png`. Acceptance: unit test for focus return; e2e: the Urgent_Pill stays tappable with a Sheet open (12.5); axe 0 serious (12.6). T5 motion is U2-I02.
- [x] **U2-A05 P0** `Toast` (SK-5) replaces the `UndoBar` visuals; countdown ring over the existing undo window. Dep: U2-A01. Req: U2-R12. DESIGN-SPEC: 4 SK-5. PNG: `dv-log.png`, `wh-feeding.png`. Prop: P-U2-18. Acceptance: window unchanged (test); one toast at a time; `role="status"`; reduced motion shows text only.
- [x] **U2-A06 P0** `AppConfig.ui` block and the `App.tsx` frame path; Settings, Handoff and Transfer become `core` targets; update `CONTRACT.md` and `api-surface.snap.txt` in the same merge. Dep: U2-A02 to U2-A05. Req: U2-R1, skeleton R11.6, R16.6. DESIGN-SPEC: 1, 4. Acceptance: skeleton vocabulary check green (no app words in `/skeleton`); old configs without `ui` still type-check.
- [x] **U2-A07 P0** Dengue Vigil switched: Dock Today, Check, Log, More (Bangla আজ, লক্ষণ, লিখুন, আরও), interim Log tab with the existing quick logs, interim More_Sheet rows for every existing screen, Urgent_Pill to the existing Go_Now panel; app glyphs for hospital and the dock icons. Dep: U2-A06. Req: U2-R1, U2-R9.3, U2-R10.2, U2-R59 (`dv.nav.*`). DESIGN-SPEC: 1, 4, 10. PNG: `dv-today.png`. Acceptance: P-U2-12 data test; every DV item in the U2-R1.3 list in at most 2 taps (e2e).
- [x] **U2-A08 P0** Witching Hour switched: Dock Tonight, Night, Medicine, More, interim More_Sheet, Get help pill (ring variant, `urgent-tint` while an urgent alert is open); shared e2e reaches Settings, Handoff and Transfer through More. Dep: U2-A06. Req: U2-R1, U2-R9.3, U2-R10.3, skeleton R11.6. DESIGN-SPEC: 1, 4. PNG: `wh-tonight.png`, `wh-more.png`. Prop: P-U2-12, P-U2-13. Acceptance: 12.1 (local), 12.5; every WH item in the U2-R1.3 list in at most 2 taps.
- [x] **U2-A09 P0** Run A gate: existing e2e (journeys, offline, network silence, a11y, perf, pwa) updated for the new navigation and green in Chromium and WebKit; screens with no mockup keep their content (U2-R1.5). Dep: U2-A07, U2-A08. Req: U2-R1, U2-R61.1, U2-R61.6. Acceptance: 12.1 (local), 12.4, 12.6, 12.11.

## Run B (P0): Dengue Vigil look

- [x] **U2-B01 P0** DV day and night tokens, category colors, contrast data test, no-pure-white and red-discipline tests. Dep: U2-A07. Req: U2-R3, dengue-vigil R14.1, R14.2. DESIGN-SPEC: 3.1. PNG: `dv-today.png`, `dv-today-night.png`. Prop: P-U2-14, P-U2-15. Acceptance: 12.6 (data test); every listed ratio within 0.1.
- [x] **U2-B02 P0** DV fonts: verify `@fontsource-variable/baloo-2`, `@fontsource-variable/baloo-da-2`, `@fontsource-variable/noto-sans-bengali` names and OFL-1.1 licenses on npm (else self-host from google/fonts and log), one woff2 per subset, precached, no package CSS; remove `@fontsource-variable/anek-bangla` and `@fontsource-variable/hanken-grotesk`; update `docs/THIRD-PARTY.md` with sizes. Dep: U2-B01. Req: U2-R4.1 to U2-R4.3, dengue-vigil R13.6. DESIGN-SPEC: 3.2. Acceptance: 12.8 (render offline, no visible hasanta), 12.11 (fonts listed separately with sizes).
- [x] **U2-B03 P0** Type scale, Bangla rules (`font-synthesis: none`, no tracking or uppercase, line heights, `Intl.Segmenter` truncation, no underline on Bangla links) and the `Digits` fixed-width box component in the skeleton; Latin `tabular-nums`. Dep: U2-B02. Req: U2-R4.4 to U2-R4.6. DESIGN-SPEC: 3.2. PNG: `dv-today-bn.png`. Prop: P-U2-7. Acceptance: 12.8 width of ১১:১১ equals ৮৮:৮৮ (e2e measurement and screenshot).
- [x] **U2-B04 P0** Day / Night / Auto (default Auto), `autoTheme`, re-evaluation each minute and on visibility change, 400 ms crossfade (instant under reduced motion), setting in Settings. Dep: U2-B01. Req: U2-R6. DESIGN-SPEC: 3.4. Prop: P-U2-11. Acceptance: unit examples 17:59, 18:00, 05:59, 06:00; e2e with emulated dark scheme.
- [x] **U2-B05 P0** Shape and space tokens, kantha stitch styles, and the DV glyph set (24 grid, 1.8 stroke, round caps) drawn from scratch. Dep: U2-B01. Req: U2-R5. DESIGN-SPEC: 3.3. PNG: `dv-today.png`, `dv-log.png`. Acceptance: no traced artwork; glyph ids with app words live only in the app.

## Run C (P0): Dengue Vigil Today in every state

- [x] **U2-C01 P0** SK-6 controls (primary, disabled with 200 ms fade, secondary, chip and glass chip, segmented, row, When row, interval chips with no preselection) and SK-7 alert cards with shape plus word. Dep: U2-A06. Req: U2-R13, U2-R14. DESIGN-SPEC: 4 SK-6, SK-7. PNG: `dv-watch-open.png`, `dv-more.png`, `dv-go.png`. Acceptance: 12.7 targets; interval chips keep `INTERVAL_CHOICES_MIN` and have no default (dengue-vigil R3.4).
- [x] **U2-C02** Dropped by U2-R3a (no room scene).
- [x] **U2-C03 P0** Watch ring: track, glow, arc gradients, Spark (day only), states before, no interval ("Choose how often to check" with the five chips) and due; `arcShare`, `spark` and `nextCheckMin` in the pure Today view model. Dep: U2-C02, U2-C06. Req: U2-R19, dengue-vigil R14.3. DESIGN-SPEC: 5.2. PNG: `dv-today.png`, `dv-today-before.png`, `dv-today-bn.png`, `dv-today-night.png`. Prop: P-U2-1, P-U2-2, P-U2-10. Acceptance: 12.9 (interval 60 and 42 min gives 0.70; due gives 1.0).
- [x] **U2-C04 P0** Bati (`assets/dv/` drawings): lit, dozing, holding the card; no Oil_Gauge; replace the hourglass motif and the `hourglass` icon id. Dep: U2-C02. Req: U2-R20, dengue-vigil R14.1, R14.3. DESIGN-SPEC: 5.3. PNG: `dv-today.png`, `dv-today-before.png`, `dv-today-bn.png`. Prop: P-U2-3. Acceptance: 12.9 (0 h 46; 31.2 h 31.1; 48 h 23; 200 h 6.9); gauge never changes color.
- [x] **U2-C05 P0** Stitched timeline with 24 h and 48 h markers, labels, now dot, the required label from the Q-001 registry entry, and the Q-004 fallback; new copy `dv.today.window` (Bangla DRAFT for Koushik's review). Dep: U2-B05. Req: U2-R21, dengue-vigil R3.4, R3.8. DESIGN-SPEC: 5.4, 10. PNG: `dv-today.png`, `dv-today-night.png`, `dv-today-bn.png`. Prop: P-U2-4, P-U2-19. Acceptance: 12.9 (S for e = 31.2 and e = 52.3), 12.12.
- [x] **U2-C06 P0** `sign_check` fields `no` and `complete`, `lastCompleteCheck` projection, legacy rule, and the interim Save behavior (design 3). Dep: none. Req: U2-R31.6, dengue-vigil R4.2, R4.3. DESIGN-SPEC: 6 DV-S7 (Data). Prop: P-U2-8. Acceptance: property at 1,000 runs; incomplete checks still on the Log and clinic card.
- [x] **U2-C07 P0** Today screens: DV-S3 (day strip, `dv.watch.notStarted`, "The fever has come down", tiles), DV-S4 (elapsed row, timeline, If in doubt line, next-check card, Check warning signs now, tiles, hidden summary), DV-S4s layout, DV-S5 (Bangla, draft chip, due state), DV-S6 (night past 48 h, `dv.watch.keep`); floating Top_Bar with patient chip; new copy `dv.today.*`, `dv.watch.chooseInterval`. Dep: U2-C01 to U2-C06, U2-B03, U2-B04. Req: U2-R26, U2-R28, U2-R29, U2-R30, U2-R59. DESIGN-SPEC: 6 DV-S3 to DV-S6, 10. PNG: `dv-today-before.png`, `dv-today.png`, `dv-today-s.png`, `dv-today-s-guide.png`, `dv-today-bn.png`, `dv-today-night.png`. Acceptance: 12.4 (DV-S4 primary top at y ≥ 384 and above the Dock at 360 x 640), 12.6, 12.8, 12.12.
- [x] **U2-C08 P0** Property: no color token depends on 24 h or 48 h; the watch shows open while an unvoided Fever_Break exists, past 48 h too. Dep: U2-C07. Req: U2-R19.10, U2-R30.6, dengue-vigil R3.5, R14.3. Prop: P-U2-9. Acceptance: 12.9 property at 1,000 runs.
- [x] **U2-C09 P0** Run C e2e and evidence: Today journeys in both languages and themes, 360 x 640, axe, screenshots side by side with the PNGs in `docs/design/ui-v2/compare/` (DV-S3, DV-S4, DV-S4s, DV-S5, DV-S6). Dep: U2-C07, U2-C08. Req: U2-R61.2, U2-R61.4, U2-R61.6. Acceptance: 12.2 (P0 scores at least 4), 12.4, 12.6.

## Run D (P0): DV-S8 Log, DV-S12 More, WH-S8 More

- [x] **U2-D01 P0** DV-S8 Log: 2 x 2 category grid (Temperature, Passed urine, Vomited with "With blood" chip, Medicine), stitched list with category dots and "by {who}", Toast after each log, secondary "The fever has come down" before the watch. Dep: U2-C01, U2-A05. Req: U2-R34, U2-R59 (`dv.toast.*`, `dv.vomit.withBloodShort`). DESIGN-SPEC: 6 DV-S8. PNG: `dv-log.png`. Acceptance: one-tap urine and vomit; With blood raises the existing urgent alert; 12.2, 12.6, 12.7.
- [x] **U2-D02 P0** DV-S12 More_Sheet rows: Medicines, Clinic card, Patients and family, Handoff summary, Move to another phone, Settings (language, Day / Night / Auto, digits, check interval), About and sources; replaces the interim sheet. Dep: U2-D01, U2-B04. Req: U2-R39, U2-R59 (`dv.more.*`). DESIGN-SPEC: 6 DV-S12. PNG: `dv-more.png`. Acceptance: 12.1, 12.2, 12.5 (pill above the scrim).
- [ ] **U2-D03 P0** WH-S8 More_Sheet rows: Changing of the guard, Crying (sheet with one-tap Crying and Calm again, the 7 days, the coping card), Temperature, Send to the other phone, Settings (birth date, language), About, Demo night for judges. Dep: U2-A08, U2-C01. Req: U2-R47. DESIGN-SPEC: 6 WH-S8. PNG: `wh-more.png`. Acceptance: 12.1, 12.2, 12.5.
- [x] **U2-D04 P0** Reachability recheck after the real sheets replace the interim ones. Dep: U2-D01 to U2-D03. Req: U2-R1. Prop: P-U2-12. Acceptance: every U2-R1.3 item in at most 2 taps (e2e, both apps).

## Run E (P0): routes, home pages, redirects, manifest and service worker

- [ ] **U2-E01 P0** `base: "/"` in both `vite.config.ts`; `router.ts` with `resolveRoute` and per-app route tables; redirects with `replaceState`; standalone to the tool. Dep: U2-A06. Req: U2-R54, U2-R55, U2-R56.2, U2-R56.5. DESIGN-SPEC: 8. Prop: P-U2-17. Acceptance: DV `/?lang=en` → `/watch/?lang=en`, `/?lang=bn` → `/watch/?lang=bn`, `/?demo` → `/demo/`; WH `/?demo=1` → `/demo/`; unknown → `/`.
- [ ] **U2-E02 P0** PWA plugin: `startUrl` option (DV `/watch/`, WH `/tonight/`), `scope: "/"`, absolute precache, navigation fallback `/index.html`, new cache version; `/healthz` unchanged. Dep: U2-E01. Req: U2-R56. DESIGN-SPEC: 8. Acceptance: every route reloads offline (e2e), network silence green, installability errors none (existing pwa spec), 12.11.
- [ ] **U2-E03 P0** DV-S1 home page: hero scene with lit Bati and full gauge, hero text and Bangla line (DRAFT), Open the watch and Try the demo, three category tiles, does-not, If in doubt line, chips (Works offline, Install after `beforeinstallprompt` or the iOS hint, Sources), footer, sticky bar with the Urgent_Pill. Dep: U2-E01, U2-C02, U2-C04. Req: U2-R24, U2-R59 (`dv.home.*`), dengue-vigil R15.1. DESIGN-SPEC: 6 DV-S1, 10. PNG: `dv-landing.png`. Acceptance: one tap to a working tool; 12.2, 12.5, 12.6, 12.12.
- [ ] **U2-E04 P0** WH-S1 home page: dial drawing with sample events, ghost with glow at presence 0.85, mobile, H1, lead, Open tonight and Demo night, "What it does" rows, does-not, Open tonight in the tab bar's place; `dialAngle` and the smoothstep fix in `ghostPresence`. Dep: U2-E01. Req: U2-R40, U2-R22, U2-R23 (drawing), U2-R59 (`wh.home.open`). WH-REVISION: 4, 5, 7. PNG: `wh-landing.png`. Prop: P-U2-5, P-U2-6. Acceptance: 12.9 (dial 20:00 270, 00:00 0, 02:31 56.6, 08:00 180; presence 0 gives 0.15, 2 h 10 m gives 0.40 ± 0.01, 6 h gives 1.0); 12.2, 12.5; sample events never touch the user's log.
- [ ] **U2-E05 P0** `/demo/` for both apps on the existing scenarios and memory store, Demo label on every screen, moment links kept. Dep: U2-E01. Req: U2-R54.1, U2-R54.2, U2-R54.4, dengue-vigil R16.4, R16.5. DESIGN-SPEC: 8. Acceptance: existing demo e2e green under `/demo/`.
- [x] **U2-E01 P0** `base: "/"` in both `vite.config.ts`; `router.ts` with `resolveRoute` and per-app route tables; redirects with `replaceState`; standalone to the tool. Dep: U2-A06. Req: U2-R54, U2-R55, U2-R56.2, U2-R56.5. DESIGN-SPEC: 8. Prop: P-U2-17. Acceptance: DV `/?lang=en` → `/watch/?lang=en`, `/?lang=bn` → `/watch/?lang=bn`, `/?demo` → `/demo/`; WH `/?demo=1` → `/demo/`; unknown → `/`.
- [x] **U2-E02 P0** PWA plugin: `startUrl` option (DV `/watch/`, WH `/tonight/`), `scope: "/"`, absolute precache, navigation fallback `/index.html`, new cache version; `/healthz` unchanged. Dep: U2-E01. Req: U2-R56. DESIGN-SPEC: 8. Acceptance: every route reloads offline (e2e), network silence green, installability errors none (existing pwa spec), 12.11.
- [x] **U2-E03 P0** DV-S1 home page: hero scene with lit Bati and full gauge, hero text and Bangla line (DRAFT), Open the watch and Try the demo, three category tiles, does-not, If in doubt line, chips (Works offline, Install after `beforeinstallprompt` or the iOS hint, Sources), footer, sticky bar with the Urgent_Pill. Dep: U2-E01, U2-C02, U2-C04. Req: U2-R24, U2-R59 (`dv.home.*`), dengue-vigil R15.1. DESIGN-SPEC: 6 DV-S1, 10. PNG: `dv-landing.png`. Acceptance: one tap to a working tool; 12.2, 12.5, 12.6, 12.12.
- [ ] **U2-E04 P0** WH-S1 home page: Dial drawing with labeled sample events, Ghost at Presence 0.85 with its candle and glow, mobile, H1, lead, Open tonight and Demo night, three tiles, does-not, sticky bar with the Get help pill; `dialAngle` and the smoothstep fix in `ghostPresence`. Dep: U2-E01. Req: U2-R40, U2-R22, U2-R23 (drawing), U2-R59 (`wh.home.open`). DESIGN-SPEC: 5.5, 5.6, 6 WH-S1. PNG: `wh-landing.png`. Prop: P-U2-5, P-U2-6. Acceptance: 12.9 (dial 20:00 270, 00:00 0, 02:31 56.6, 08:00 180; presence 0 gives 0.15, 2 h 10 m gives 0.40 ± 0.01, 6 h gives 1.0); 12.2, 12.5; sample events never touch the user's log.
- [x] **U2-E05 P0** `/demo/` for both apps on the existing scenarios and memory store, Demo label on every screen, moment links kept. Dep: U2-E01. Req: U2-R54.1, U2-R54.2, U2-R54.4, dengue-vigil R16.4, R16.5. DESIGN-SPEC: 8. Acceptance: existing demo e2e green under `/demo/`.

## Run F (P0): docs, deploy and live e2e (completes P0)

- [x] **U2-F01 P0** Update links in `README.md`, `docs/demo/LIVE-URLS.md`, `docs/demo/SHOT-LIST.md`, `docs/demo/RECORDING-CHECKLIST.md`, `docs/devpost/story.md`, `docs/devpost/testing-instructions.md` to `/`, `/watch/`, `/tonight/` and `/demo/`. Dep: U2-E05. Req: U2-R57. DESIGN-SPEC: 8. Acceptance: 12.12 copy lint, 12.13.
- [ ] **U2-F02 P0** Deploy both apps with `scripts/deploy.mjs`; live e2e (`npm run e2e:live`) including the More journeys, every route offline and the urgent-pill loop; roll back to the last green deploy if red (U2-R2.2); at 2026-12-04 15:00 apply the fallback if P0 is not green on live (U2-R2.1). Dep: U2-F01. Req: U2-R2, U2-R61.1, U2-R61.13. Acceptance: 12.1, 12.13 (live URLs answer 200).
- [ ] **U2-F03 P0** P0 evidence pack: compare images for every P0 screen (DV-S1, DV-S3 to DV-S6, DV-S8, DV-S12, WH-S1, WH-S8), critic scores, the Bangla rendering screenshot, budgets table. Dep: U2-F02. Req: U2-R61. Acceptance: 12.2 (P0 at least 4 in all five), 12.4 to 12.8, 12.11.

## Run G (P1): Dengue Vigil watch start, check, Go to hospital now, clinic card

- [x] **U2-G01 P1** DV-S3b start-the-watch Sheet: Q-005 and Q-002 quote blocks with registry links, interval chips (none selected), Start the watch always enabled, then the arc grows from 0 over 600 ms and `dv.watch.firstCheck` shows. Dep: Run C, U2-A04. Req: U2-R27, dengue-vigil R3.2 to R3.4. DESIGN-SPEC: 6 DV-S3b. PNG: `dv-watch-open.png`. Acceptance: logging the Fever_Break never blocked; 12.2 (P1 at least 3), 12.12.
- [x] **U2-G02 P1** DV-S7 check: stitch progress, Q-004 block, one card per registry item with Bangla, Yes / No / Not sure (the missing No button), tap again clears, Yes or Not sure saves `complete: false` and opens DV-S9 at once, Bati peek; new copy `dv.check.progress`. Dep: U2-C06, U2-C01. Req: U2-R31, dengue-vigil R4.1, R4.2, R4.6. DESIGN-SPEC: 6 DV-S7. PNG: `dv-check.png`. Prop: P-U2-8. Acceptance: 12.2, 12.6, 12.7; no red on a Yes.
- [x] **U2-G03 P1** DV-S7b end of list: closing prompt with Q-003 and Q-008, Save check enabled only when all answered, `due` rings and "Answer every item first". Dep: U2-G02. Req: U2-R32, dengue-vigil R4.3, R4.4. DESIGN-SPEC: 6 DV-S7b. PNG: `dv-check-end.png`. Acceptance: 12.2, 12.12.
- [x] **U2-G04 P1** SK-9 `Breather` and DV-S7c check saved: glow and stitch ring, Bati with card, three badges, title, body, closing-prompt card, Back to Today; never after Yes or Not sure; forbidden words absent. Dep: U2-G03. Req: U2-R16, U2-R33, U2-R59 (`dv.saved.*`). DESIGN-SPEC: 4 SK-9, 6 DV-S7c. PNG: `dv-check-saved.png`. Acceptance: 12.2, 12.12.
- [x] **U2-G05 P1** DV-S9 Go to hospital now (layer and `/hospital/` page): red header (night: `urgent-tint`), reasons card or the no-reason text with Q-003 and Q-008, call rows only for verified numbers else `help.fallback`, clinic-card row, current-place ring on the pill. Dep: U2-A03, U2-E01. Req: U2-R36, U2-R54.1, dengue-vigil R9. DESIGN-SPEC: 6 DV-S9, 8. PNG: `dv-go.png`. Acceptance: opens in under 1 s offline; no hospital names; 12.2, 12.5, 12.6.
- [x] **U2-G06 P1** DV-S10 clinic card: title row, bilingual rows in R10.1 order, pending-review chip, Copy text and Print. Dep: U2-C01. Req: U2-R37, dengue-vigil R10, U2-R59 (`dv.card.*`). DESIGN-SPEC: 6 DV-S10. PNG: `dv-card.png`. Acceptance: no interpretation words; print preview screenshot; 12.2.

## Run H (P1): Witching Hour look, Tonight dial, feeding

- [ ] **U2-H01 P0** WH tokens: the DV night and day tokens plus the extra WH tokens (WH-REVISION 1), the DV theme picker in Settings (night default), and the contrast data test. Dep: Run A. Req: U2-R7.2 to U2-R7.6, witching-hour R9.1. WH-REVISION: 1. PNG: `wh-tonight.png`. Prop: P-U2-14, P-U2-15. Acceptance: 12.6.
- [ ] **U2-H02 P0** Fonts: Figtree and Newsreader italic from the DV packages, Fredoka 600 (`@fontsource-variable/fredoka`, one latin woff2) for the big numbers only; type scale of WH-REVISION 2; `dockPlacement: "above"` (WH-REVISION 3); remove `@fontsource-variable/fraunces` and `@fontsource-variable/plus-jakarta-sans` from the app and from `docs/THIRD-PARTY.md`. Dep: U2-H01. Req: U2-R7.1, U2-R7.7, witching-hour R9.1. WH-REVISION: 2, 3. Acceptance: 12.11.
- [ ] **U2-H03 P0** WH-S3 Tonight and the 360 x 640 layout: live dial events (feeds, diapers, sleep bands, running feed), now hand, mobile, ghost with glow, number block, legend, 3 x 2 one-tap grid, Woke while a sleep runs. Dep: U2-H01, U2-E04. Req: U2-R42, U2-R23, U2-R22, U2-R59 (`wh.legend`). WH-REVISION: 4 to 7. PNG: `wh-tonight.png`, `wh-tonight-s.png`, `wh-tonight-s-guide.png`. Prop: P-U2-5, P-U2-6. Acceptance: 12.4 (every tile top at y >= 384, last row at least 8 px above Get help now), 12.2.
- [ ] **U2-H04 P0** WH-S4 while a feed runs: dimmed marks, running band, glow at presence 0.15, Feeding now · {side}, running time, Feed done and Switch (64 tall, 56 at 360), toast "started". Dep: U2-H03. Req: U2-R43, U2-R59 (`wh.feed.*`, `wh.toast.started`). WH-REVISION: 7. PNG: `wh-feeding.png`. Acceptance: 12.2, 12.7.

## Run I (P1): motion T1 to T5, other moments, ambient loops

- [x] **U2-I01 P1** Motion engine `motion.ts`: easing tokens, View Transitions with WAAPI fallback and instant swap, Reduced_Motion path, fixed Dock and pill, interrupt on tap. Dep: Run A. Req: U2-R49. DESIGN-SPEC: 7.1. Prop: P-U2-16. Acceptance: 12.10.
- [ ] **U2-I02 P1** T1 horizontal push (every dock change and Back chip), T5 sheet rise and 250 ms close, dock highlight slide. Dep: U2-I01. Req: U2-R50.1, U2-R50.5, U2-R52.3. DESIGN-SPEC: 7.2. Filmstrip: `film-T1.png`, `film-T5.png`. Acceptance: 12.3.
- [x] **U2-I03 P1** T2 answering No and T3 save to breather. Dep: U2-I01, U2-G04. Req: U2-R50.2, U2-R50.3. DESIGN-SPEC: 7.2. Filmstrip: `film-T2.png`, `film-T3.png`. Acceptance: 12.3.
- [ ] **U2-I04 P1** T4 urgent pill grows into Go to hospital now (`go-now`), also from a Yes or Not sure button. Dep: U2-I01, U2-G05. Req: U2-R50.4. DESIGN-SPEC: 7.2. Filmstrip: `film-T4.png`. Acceptance: 12.3; DV-S9 usable within 1 s.
- [ ] **U2-I05 P1** Ambient loops: net sway, flame flicker, glow breathe, star twinkle, Spark, dozing z (4 px), ghost float 4 px over 6 s, mobile sway ±3 degrees over 8 s, candle flicker 2.6 s; off under Reduced_Motion, paused when hidden. Dep: U2-I01, Run C, U2-H03. Req: U2-R53. DESIGN-SPEC: 7.3. Acceptance: 12.10 (loops absent under reduced motion); a test that every loop's full cycle is at least 3 s and amplitude at most 4 px or 4 degrees.
- [ ] **U2-I06 P1** Other moments: elapsed count-up (800 ms) and minute digit roll (300 ms), check-due card raise once, WH Now_Hand step (300 ms). Dep: U2-I01. Req: U2-R52.2, U2-R52.4, U2-R52.5. DESIGN-SPEC: 7.2. Acceptance: 12.10.
- [ ] **U2-I07 P1** Motion parity and reduced-motion e2e: pause animations at each filmstrip time, save `compare/film-T{n}.png`, assert `getAnimations()` empty under reduced motion. Dep: U2-I02 to U2-I06. Req: U2-R61.3, U2-R61.10. Acceptance: 12.3, 12.10.

## Run J (P1): desktop pages and standalone pages

- [ ] **U2-J01 P1** DV-S2 and WH-S2 desktop home pages; 600 to 1023 px centered mobile page. Dep: U2-E03, U2-E04. Req: U2-R25, U2-R41. DESIGN-SPEC: 6 DV-S2, WH-S2. PNG: `dv-landing-desk.png`, `wh-landing-desk.png`. Acceptance: 12.2.
- [ ] **U2-J02 P1** Desktop tool view: 390 column centered on the app background, context aside on the right, Dock and pill fixed to the column. Dep: Run A. Req: U2-R58. DESIGN-SPEC: 9. Acceptance: screenshots at 1280 x 800; 12.6.
- [ ] **U2-J03 P1** `/sources/` registry page, read-only, both languages; `/hospital/` page wired to DV-S9. Dep: U2-E01, U2-G05. Req: U2-R54.1, U2-R2.3. DESIGN-SPEC: 8. Acceptance: offline reload; citation check green.
- [ ] **U2-J04 P1** References log: every reference used goes in `docs/design/references.md` (link plus what was taken), no Mobbin images committed. Dep: none. Req: U2-R60. DESIGN-SPEC: 11. Acceptance: file reviewed at G7.

## Run K (P2): remaining screens

- [ ] **U2-K01 P2** WH-S9 bottle sheet: stepper, When row, Log bottle; omit ml / oz if no unit field exists. Dep: Run H. Req: U2-R48, witching-hour R1.3. DESIGN-SPEC: 6 WH-S9. PNG: `wh-bottle.png`. Prop: P-WH-13. Acceptance: 12.2.
- [ ] **U2-K02 P2** WH-S5 night log: Hand over chip, three summary tiles, stitched list, own-log note. Dep: Run H. Req: U2-R44. DESIGN-SPEC: 6 WH-S5. PNG: `wh-night.png`. Acceptance: no targets or norms; 12.2.
- [ ] **U2-K03 P2** WH-S6 medicine too soon: plan card, dashed due alert, Do not log it, Log it anyway with reason. Dep: Run H. Req: U2-R45, witching-hour R3. DESIGN-SPEC: 6 WH-S6. PNG: `wh-medicine.png`. Acceptance: P-WH-1 still green; 12.2.
- [ ] **U2-K04 P2** WH-S7 Get help now: verified quote blocks (Q-011, Q-012), not-full line, local emergency button with no digits, pill current-place state. Dep: Run H. Req: U2-R46, witching-hour R5. DESIGN-SPEC: 6 WH-S7. PNG: `wh-help.png`. Acceptance: citation check; 12.2, 12.5.
- [ ] **U2-K05 P2** DV-S11 medicines: plan tile, blocked state with next allowed and last-dose cards, Log it anyway with reason sheet, note line. Dep: Run G. Req: U2-R38, dengue-vigil R7. DESIGN-SPEC: 6 DV-S11. PNG: `dv-meds.png`. Acceptance: no dose fields or units; 12.2.
- [x] **U2-K06 P2** DV-S8b temperature sheet: digit-group wheel inside the existing field range, °C / °F, When row, Save {value}. Dep: Run D. Req: U2-R35, dengue-vigil R3.1, R3.2. DESIGN-SPEC: 6 DV-S8b. PNG: `dv-temp.png`. Acceptance: no free text; never says the fever has broken; 12.2.

## Run L (P2): transitions T6 to T8, scroll collapse, loader

- [x] **U2-L01 P2** T6 logged row and toast drain (window scaled to the existing undo window), Undone state. Dep: U2-I01, U2-D01. Req: U2-R51.1. Filmstrip: `film-T6.png`. Acceptance: 12.3, 12.10.
- [ ] **U2-L02 P2** T7 home page to Today (`room`), sheet rise, ring and dock arrival. Dep: U2-I01, U2-E03. Req: U2-R51.2. Filmstrip: `film-T7.png`. Acceptance: 12.3, 12.10.
- [ ] **U2-L03 P2** T8 feed started and its reverse. Dep: U2-I01, U2-H04. Req: U2-R51.3. Filmstrip: `film-T8.png`. Acceptance: 12.3, 12.10.
- [ ] **U2-L04 P2** Today scroll collapse (M13) compact bar. Dep: Run C, U2-I01. Req: U2-R52.1. Acceptance: tied to scroll position; reduced motion still shows the compact bar without parallax.
- [ ] **U2-L05 P2** SK-10 character loader. Dep: U2-I01. Req: U2-R17. DESIGN-SPEC: 4 SK-10. Acceptance: shows for saves over 300 ms; reduced motion shows still eyes and "Loading".

## Traceability (requirement to property to task)

| Req | Property | Tasks |
|---|---|---|
| U2-R1 | P-U2-12 | U2-A06 to U2-A09, U2-D04 |
| U2-R2 | none (release rule) | U2-F02 |
| U2-R3 | P-U2-14, P-U2-15 | U2-B01 |
| U2-R4 | P-U2-7 | U2-B02, U2-B03 |
| U2-R5 | none (visual) | U2-B05 |
| U2-R6 | P-U2-11 | U2-B04 |
| U2-R7 | P-U2-14, P-U2-15 | U2-H01, U2-H02 |
| U2-R8 | e2e layout | U2-A01 |
| U2-R9 | P-U2-20 | U2-A02 |
| U2-R10 | P-U2-13 | U2-A03 |
| U2-R11 | e2e | U2-A04 |
| U2-R12 | P-U2-18 | U2-A05 |
| U2-R13, U2-R14 | e2e, axe | U2-C01 |
| U2-R15 | e2e layout | U2-A01 |
| U2-R16 | none (visual) | U2-G04 |
| U2-R17 | e2e | U2-L05 |
| U2-R18 | visual parity | U2-C02 |
| U2-R19 | P-U2-1, P-U2-2, P-U2-9, P-U2-10 | U2-C03, U2-C08 |
| U2-R20 | P-U2-3 | U2-C04 |
| U2-R21 | P-U2-4, P-U2-19 | U2-C05 |
| U2-R22 | P-U2-6 | U2-E04 |
| U2-R23 | P-U2-5 | U2-E04, U2-H03 |
| U2-R24, U2-R25 | visual parity | U2-E03, U2-J01 |
| U2-R26 to U2-R30 | P-U2-9, P-U2-10, e2e layout | U2-C07 to U2-C09 |
| U2-R31 to U2-R33 | P-U2-8 | U2-C06, U2-G02 to U2-G04 |
| U2-R34 | e2e | U2-D01 |
| U2-R35 | none (unit) | U2-K06 |
| U2-R36 | P-U2-13 | U2-G05 |
| U2-R37 | none (unit) | U2-G06 |
| U2-R38 | P-DV-12 | U2-K05 |
| U2-R39 | P-U2-12 | U2-D02 |
| U2-R40, U2-R41 | P-U2-5, P-U2-6 | U2-E04, U2-J01 |
| U2-R42, U2-R43 | P-U2-5, P-U2-6 | U2-H03, U2-H04 |
| U2-R44 to U2-R48 | P-WH-1, P-WH-13 | U2-K01 to U2-K04 |
| U2-R47 | P-U2-12 | U2-D03 |
| U2-R49 to U2-R53 | P-U2-16 | U2-I01 to U2-I07, U2-L01 to U2-L04 |
| U2-R54 to U2-R56 | P-U2-17 | U2-E01, U2-E02, U2-E05, U2-J03 |
| U2-R57 | link check | U2-F01 |
| U2-R58 | e2e | U2-J02 |
| U2-R59 | copy lint, catalog tests | every screen task that adds a key |
| U2-R60 | review | U2-J04 |
| U2-R61 | all | U2-A09, U2-C09, U2-F02, U2-F03, U2-I07 |

## Kiro review log

Format: `date time (Asia/Dhaka) | tasks | change | why | impact`.

2026-12-03 16:07 | all | Created (task UI2-02): 67 tasks in Runs A to L, P0 first (A to F), then P1 (G to J), then P2 (K, L), each with requirement ids, DESIGN-SPEC sections, PNGs or filmstrips, and section 12 checks. | UI v2, Koushik's decision 2026-12-03. | Run F completes P0.
2026-12-04 12:00 | U2-H01 to U2-H04, U2-E04, U2-I05 | WH look follows WH-REVISION.md: H01 to H04 are P0 (the home page, Tonight, the dial, the ghost and the themes are the realistic WH scope); the glow, not the body, shows presence. | Koushik's decision 2026-12-04. | Code in task UI2-WH1; the other WH restyles stay P1 and P2.
2026-12-04 19:03 | U2-G02 (DV-S7 e2e) | C-01, done by Claude (Anthropic) at Koushik's request, not Kiro. ui2-flow DV-S7 pins the clock to 11:00 Dhaka; no assertion changed. | The Automatic theme turns night at 6 pm Dhaka, so the day-ink check failed on every CI run after 6 pm. | apps/dengue-vigil/e2e/ui2-flow.spec.mjs; PR #76.
2026-12-04 19:30 | U2-F02 | C-02, done by Claude (Anthropic) at Koushik's request, not Kiro. PR #76 merged; main @ 56fc9dc deployed with scripts/deploy.mjs, smoke PASS on both apps; npm run e2e:live 168 passed, 6 skipped, 0 failed. C-03 redeployed main @ e5ed8ca at 19:49: smoke PASS, shared live e2e 33 passed, 0 failed. Checkbox left open: not every U2-F02 acceptance item was rechecked. | Koushik asked Claude to review, merge and deploy the remaining work. | docs/demo/LIVE-URLS.md.
2026-12-04 20:14 | U2-F03 (compare images) | C-04, done by Claude (Anthropic) at Koushik's request, not Kiro. The four DV capture specs write compare PNGs only with E2E_SHOTS=1; ui2-flow and ui2-log pin 11:00 Dhaka and fail a shot whose drawn theme does not match its name. | Run after 6 pm, they saved night renders under day names (23 of 42 at 19:59); C-01 committed three of them. | PR #78, merged b509e16; all 249 committed day/night images match their names.
