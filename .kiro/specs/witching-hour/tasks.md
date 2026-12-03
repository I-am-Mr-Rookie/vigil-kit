# Tasks: Witching_Hour (`/apps/witching-hour`)

Tags: **P0** required, **P1** wanted, **P2** if ahead. Each task is one 30 to 60 minute dispatch for the Witching Hour lane, which owns `/apps/witching-hour/**`. `Dep` lists task ids that must be merged first; `SK-nn` ids are skeleton tasks. `Req` links to `requirements.md`. `Prop` links to `design.md` section 11. Skeleton interface requests are in design section 10 (SK-REQ-n). Where a task needs an unresolved request, it names the interim path.

Starts at G2. Order: shell (A), data (B), domain (C), screens (D), dose and handoff (E), P1 (F), demo (G), proof (H).

## A. Walking skeleton (G2)

- [x] **WH-01 P0** App shell: `package.json`, `index.html`, `main.ts` calling `mountApp(config, root)`, an `AppConfig` with the `candle` placeholder theme, empty rules, one placeholder home, `manifest.webmanifest` and icons. Dep: SK-04, SK-05. Req: R12.1, R12.2. Acceptance: builds, installs, loads offline in Playwright; deployed by the Release lane.
- [x] **WH-02 P0** Boundary and size wiring: add the app to the root `check`, `build`, and size check; import-boundary lint (only `@vigil/core*`). Dep: WH-01, SK-03, SK-07. Req: R12.1. Acceptance: root `npm run check` includes the app; a planted import from `apps/dengue-vigil` fails.

## B. Data files (cited, no code logic)

- [x] **WH-03 P0** Event types in `data/eventTypes.ts` (design 2) with fields and `quickLog`; unit test that every type validates a sample and rejects a bad value. Dep: WH-01, SK-13. Req: R1.1, R1.3. Acceptance: tests pass; no free-text field.
- [x] **WH-04 P0** Copy catalog `copy/en.ts` for all keys used so far (plain language, grade 6): logs, timers, plan form, dose blocked text, handoff, first run and About text ("what it does", "what it does not do", "If in doubt, seek care now."), alert text. No reassurance words. Dep: WH-01. Req: R3.1, R10.1, R10.3. Prop: P-WH-10. Acceptance: copy lint test passes (task WH-27 adds the full lint).
- [x] **WH-05 P0** Citation build step: a small script that generates `data/generated/citations.ts` from `docs/clinical/quotes.json` (verified entries only) and fails if a referenced quote id is missing or `verified` is false. Dep: WH-01, CL-01 (done). Req: R5.2, R7.3. Prop: P-WH-9. Acceptance: script and data test pass; flipping `verified` to false in a fixture makes the build fail.
- [x] **WH-06 P0** `data/citedBlocks.ts` for Get_Help_Now (Q-011, Q-012 enabled; emergency number disabled) and `data/rules.ts` with `wh.fever_under_3m` (Q-010, enabled) and `wh.wet_diaper_min` (Q-013, `enabled: false`). Dep: WH-04, WH-05, SK-20. Req: R5.2 to R5.4, R7.2, R7.3. Prop: P-WH-9. Acceptance: `loadRules` returns ok; citation test passes; disabled blocks carry a reason string.
- [x] **WH-07 P0** `data/theme.ts`: the `candle` tokens and ghost constants (design 7); glyph set (ghost, candle, bottle, drop, moon, thermometer). Dep: WH-01, SK-60. Req: R9.1, R9.4. Acceptance: `contrastReport` test passes for all token pairs; no pure white.

## C. Domain logic (pure, property-tested)

- [x] **WH-08 P0** `domain/lastFeed.ts` and `domain/feedSide.ts` (`lastFeed`, `lastBreastSide`, `runningFeed`) with reference models in `test/reference/`. Dep: WH-03, SK-11, SK-15. Req: R1.2, R2.1, R2.5. Prop: P-WH-3, P-WH-4. Acceptance: both property tests pass at 1,000 runs.
- [x] **WH-09 P0** `domain/sleep.ts` and `domain/crying.ts` (pairing, clipping, 7 bins) with reference model. Dep: WH-03, SK-11. Req: R4.1, R6.1. Prop: P-WH-5. Acceptance: property test passes at 1,000 runs; shrunk counterexamples saved if found.
- [x] **WH-10 P0** `domain/ghost.ts` (`ghostPresence`) and a monotone-bound test. Dep: WH-07. Req: R2.2, R2.3. Prop: P-WH-2. Acceptance: property passes at 1,000 runs.
- [x] **WH-11 P0** `domain/ageBand.ts` and `domain/diaperCounts.ts`. Interim for the Birth_Date: `weeksOld` (SK-REQ-3). Dep: WH-03, SK-15. Req: R7.1, R8.1. Prop: P-WH-8, P-WH-12. Acceptance: properties pass at 1,000 runs.

## D. Screens

- [x] **WH-12 P0** Home screen: alert stack, ghost signature, three timers, running-feed timer, 2 by 3 quick-log grid in the bottom 40%, "More" sheet. Undo bar and vibration come from core. Dep: WH-06, WH-07, WH-08, WH-10, SK-61, SK-62. Req: R1.1, R1.2, R1.6, R2.1 to R2.6, R9.6. Prop: P-WH-11. Acceptance: Playwright logs each P0 type in at most 2 taps at 360 by 640; timers update within 1 s.
- [ ] **WH-13 P0** Log sheets: bottle (counter, unit), backdating (5, 15, 30 min, exact time), error display that keeps input. Dep: WH-12. Req: R1.3 to R1.5, R1.7. Prop: P-WH-13. Acceptance: Playwright backdates a feed; a 10-minute-future time is rejected with a message.
- [ ] **WH-14 P0** Timer detail view (exact time, caregiver, side or type on tap) and the "Night" tab (today's timeline, undo). Dep: WH-12. Req: R2.4, R1.6. Acceptance: Playwright taps a timer and sees the detail.
- [ ] **WH-15 P0** Get_Help_Now content: `help` config from enabled blocks, fixed line, the emergency fallback label "Call your local emergency number". Core `HelpButton` on every route. Dep: WH-06, WH-12, SK-61. SK-REQ-7 for the `HelpConfig` shape. Req: R5.1 to R5.5. Prop: P-WH-15. Acceptance: Playwright opens help from home, a sheet, About, first run, and the demo; offline; no "111" in the page text.
- [ ] **WH-16 P0** First run and About with the framing text and the "alerts only while the app is open" line; Settings gets the optional birth-date entry. Dep: WH-04, WH-12. Req: R10.1, R10.4. Acceptance: first-run screen appears once; About reachable; text matches the catalog.

## E. Dose guard and handoff

- [ ] **WH-17 P0** Medicine plans: `PlanForm` wiring with "from your prescription/label" and "Check with your doctor or pharmacist", no defaults, no suggestions; home plan cards (last dose, next allowed). Dep: WH-12, SK-63. Req: R3.1, R3.3, R3.4. Acceptance: Playwright creates a plan; no list or default is present.
- [ ] **WH-18 P0** Dose flow: `DoseSheet` blocked state (who, when, next allowed), the override with a typed reason, override shown in the handoff, merge-violation alert text. Dep: WH-17. Req: R3.2, R3.5, R3.6. Prop: P-WH-1. Acceptance: property test passes at 1,000 runs; Playwright shows the block with names and times.
- [ ] **WH-19 P0** Handoff extra lines in `domain/handoffLines.ts` and screen wiring. Needs SK-REQ-1; interim: render the whole text in the app and use `buildHandoff` for alerts and plans only. Dep: WH-08, WH-09, WH-11, WH-18, SK-42. Req: R4.1, R4.2, R4.4, R4.5. Prop: P-WH-6. Acceptance: property passes at 1,000 runs; confirmed handoff restarts the period.
- [ ] **WH-20 P1** Fever rule in the UI: temperature sheet (tenths stepper, method, age-band question when no Birth_Date), alert banner with the Why view quoting Q-010, link to Get_Help_Now. Dep: WH-06, WH-11, WH-12. Req: R7.1 to R7.4. Prop: P-WH-7. Acceptance: property passes at 1,000 runs; Playwright: a 38.0 logged for "Yes" shows an urgent alert with quote; 37.9 shows nothing; no "normal" text. Scheduled early because the safety path is cheap to exercise; it is cut with the other P1 items if G4 slips.

## F. P1 and P2

- [x] **WH-21 P1** Crying tab: 7-day bars, text table, age in weeks, `wh.cb.crying_peak` block with the peak marker from 6 weeks, "Need a break?" card (Q-015 only), links to Get_Help_Now. Dep: WH-09, WH-15, SK-61. Req: R6.1 to R6.4. Acceptance: Playwright; no target line; disabled coping blocks are not rendered.
- [x] **WH-22 P1** Wet-diaper tally on the Night tab: 24 h counts for wet and dirty; the Q-013 block beside the count only when the Birth_Date is set and age is at least day 5. No verdict word. Dep: WH-11, WH-14. Req: R8.1, R8.2. Prop: P-WH-12. Acceptance: Playwright with and without a Birth_Date.
- [ ] **WH-23 P1** Handoff share and send: copy as text, share sheet, send night log through core transfer (file first, QR if SK QR task is done). Dep: WH-19, SK-64 (file), SK-72 (QR, optional). Req: R4.3. Acceptance: Playwright exports a bundle on one context and imports it on another.
- [ ] **WH-24 P2** Wet-diaper due alert (`wh.wet_diaper_min`) behind SK-REQ-4 and a clinical review of Q-013. Dep: WH-22, SK-REQ-4, clinical lane review. Req: R8.3. Acceptance: rule stays disabled unless the review record exists.
- [ ] **WH-25 P2** Notes: optional free-text note on a log and in the handoff. Needs SK-REQ-2. Dep: WH-19. Req: R1.5. Acceptance: note appears in the handoff and is cut first.
- [ ] **WH-26 P2** Fahrenheit entry with a documented rounding rule that fires earliest, after clinical review. Dep: WH-20. Req: R7.5 (change control needed). Acceptance: property test against a reference; blocked until the steward revises R7.5.

## G. Demo

- [ ] **WH-27 P0** Copy lint (full): scans every catalog string for reassurance words, "likely", "unlikely", and dose units outside `wh.unit.*`; scans the first-run, About, and help text for required phrases. Runs in `npm run check`. Dep: WH-04, WH-16. Req: R10.2, R10.3. Prop: P-WH-10. Acceptance: passes on the catalog; fails on a planted "safe" (test of the lint).
- [x] **WH-28 P0** Scenario "Week six, 3 a.m." in `data/scenario.ts` with moments `early-dose`, `crying`, `handoff`, `ghost`; demo bar wiring through core; moment links. Dep: WH-18, WH-19, SK-70. Req: R11.1 to R11.6. Prop: P-WH-14. Acceptance: scenario test passes; Playwright follows each link; the demo leaves real data untouched.

## H. Proof

- [ ] **WH-29 P0** End-to-end P0 journeys on the local build: log in two taps, ghost timer, blocked double dose, handoff, Get_Help_Now, first run, demo scenario. Also offline reload and network silence (zero third-party requests, no requests after load except own assets). Dep: WH-12 to WH-19, WH-28. Req: R1 to R5, R10, R11, R12.2. Acceptance: all pass in Chromium and WebKit locally.
- [ ] **WH-30 P0** Accessibility and visual QA: axe on each P0 screen (zero serious or critical), screenshots at 390 by 844 and 1280 by 800 in `docs/demo/screens/` (handed to the Release lane), contrast report in CI. Dep: WH-29. Req: R9, R12.3. Acceptance: axe clean; screenshots saved.
- [ ] **WH-31 P0** Performance: first-load JS at most 200 KB compressed (shared check), interactive in under 3 s on the throttled profile, rule evaluation over 5,000 events under 100 ms. Dep: WH-29. Req: R12.1. Acceptance: size check and a timed Playwright test pass.
- [ ] **WH-32 P0** Property suite at full count and the live-URL run: all P-WH properties at 1,000 cases, the e2e journeys against the deployed URL, a saved report. Dep: WH-30, WH-31, the Release deploy. Req: R12.4. Acceptance: report under `docs/run/runs/`; failures are filed as tasks.
- [ ] **WH-33 P0** Human-style QA dispatch for G4: tap, rotate, resize, go offline, recover from a wrong tap, use at low brightness. Files bugs as tasks. Dep: WH-32. Req: R1 to R11. Acceptance: a QA report listing what was tried and every bug filed.

## Dependencies on other lanes

| Need | From | Needed by |
|---|---|---|
| UI primitives, handoff, transfer, demo (SK-61 to SK-65, SK-70) | Core | WH-12, WH-19, WH-23, WH-28 |
| SK-REQ-1, SK-REQ-3, SK-REQ-6, SK-REQ-7 answered | Core and the conductor | WH-11, WH-15, WH-19 |
| More Verified urgent-symptom quotes for babies; official emergency number; an official coping quote | Clinical lane | WH-15, WH-21 (enabled when Verified; not blockers) |
| Deploy of the app shell and live URL | Release | WH-32 |

## Gate map

- G2: WH-01, WH-02.
- G4 (due 2026-12-03 22:00): all P0 tasks, including WH-33. P1 tasks WH-20 to WH-23 are cut first if G4 is late (compression rule: after 2026-12-04 02:00, P0 only).

