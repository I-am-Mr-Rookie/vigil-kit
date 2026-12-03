# Tasks: Dengue_Vigil

Status: G1 plan by the dengue-vigil spec steward, 2026-12-03. Requirement ids are in `requirements.md`; properties (P-DV-n) and skeleton requests (SR-n) are in `design.md`. Skeleton tasks (SK-n) are in `.kiro/specs/vigil-skeleton/tasks.md`.

Legend: **P0/P1/P2** priority. **[MIN]** is in the minimal P0 compression set (build-system: timeline, warning-sign check, urine and vomiting alerts, Go_Now with the clinic card, both languages). Each task is sized for one 30 to 60 minute dispatch. Dev work starts at G2 (apps lane), so most tasks depend on the skeleton interface freeze (SK-02, SK-08). "Dep" lists task ids that must be done first. Owned paths are under `apps/dengue-vigil/` unless noted. Never edit `/skeleton`; ask for it through the skeleton requests.

DV-02 is first among the clinical tasks: it has no dependency and unblocks G5 (the warning-sign check needs one verified quote per item). It must be dispatched before or alongside DV-01, and DV-16 and DV-64 depend on it.

Every task ends with: the fast tests pass, a devlog entry is appended, and the merge gate is green.

## A. Clinical gate (blocking safety items first)

- [x] **DV-02 P0 [MIN]** Clinical request (owner: Clinical lane, tracked here). Ask for one verified quote per WHO warning-sign item from S-001 (abdominal pain, breathing, bleeding, restlessness, blood in vomit or stool, thirst, skin, weakness), plus blood in vomit, urine 4-6 h (Q-017 route), WHO defervescence (Q-020), 999 and 16263 on official `.gov.bd` pages, and any official Bangla line. Output: new rows in `quotes.json`, or a written "not reachable" note per item. No code change. Dep: none. Req: R4.1, R5.2, R9.3, R13.2. Acceptance: a list in `docs/run/runs/DV-02.md` with verified or unreachable per item.
- [ ] **DV-01 P0 [MIN]** Citation generator. `tools/gen-citations` reads `docs/clinical/quotes.json` and writes `src/data/citations.ts` (id, source id, locator, quote, URL, `verified`, derivation). Fails if a quote id used in data is missing. Dep: SK-02. Req: R17.1. Prop: P-DV-6. Acceptance: unit test; regenerating after flipping a quote to false changes the output.
- [ ] **DV-03 P0 [MIN]** Disabled register. `src/data/disabled.ts` typed list from design section 6, with a unit test that it equals the rows with `enabled: false` in rules, warning signs and emergency data. Dep: DV-01. Req: R17.4, R17.5. Prop: P-DV-6. Acceptance: test passes; flipping a row without updating the register fails.

## B. Data and pure logic

- [ ] **DV-10 P0 [MIN]** Event types and validation in `src/events/eventTypes.ts` (design section 2), no dose fields, single `illness_start` per Watch. Dep: SK-13, DV-01. Req: R1.1, R1.3, R1.4, R1.6, R3.1. Prop: P-DV-12. Acceptance: unit tests for each type and for rejecting a future fever date.
- [x] **DV-11 P0 [MIN]** `illnessDay`, `dayWindow`, constants file. Dep: DV-10. Req: R1.1, R2.1. Prop: P-DV-1. Acceptance: property test at 1,000 runs including the time-zone change.
- [ ] **DV-12 P0 [MIN]** Window phase rule (Q-006, earliest bound) and timeline model. Dep: DV-11, SK-22. Req: R2.2 to R2.5. Prop: P-DV-1. Acceptance: unit test for the day 3 start and day 7 end; banner absent when Q-006 is flipped to unverified.
- [x] **DV-13 P0 [MIN]** `criticalWatchAt` and the check prompt rule (`elapsed`, caregiver interval, no default). Dep: DV-10, SK-24. Req: R3.2 to R3.8. Prop: P-DV-2, P-DV-17. Acceptance: property tests; a catalog scan of watch keys finds no forbidden words.
- [x] **DV-14 P0 [MIN]** Vomit rules `dv.vomit.1h` and `dv.vomit.6h` from Q-007 with the derivation note, and the disabled `dv.vomit.blood` row. Dep: DV-10, DV-01, SK-21. Req: R6.1 to R6.4. Prop: P-DV-3. Acceptance: property test against the reference model at 1,000 runs; shrunk counterexamples saved on failure.
- [ ] **DV-15 P0 [MIN]** Urine rule row (disabled), record-only timer logic, and the enabled-config test helper. Dep: DV-10, SK-21. Req: R5.1 to R5.6. Prop: P-DV-5. Acceptance: property test with the rule enabled in a test config; shipped config produces no urine Alert.
- [ ] **DV-16 P0 [MIN]** Warning-sign data and rule: item list from design 3.3 (Q-007 item, generic item, disabled items in `disabled.ts`), `yes` and `unsure` rules. Dep: DV-01, DV-03, SK-22. Req: R4.1 to R4.6. Prop: P-DV-4. Acceptance: property test; all-no gives no urgent Alert.
- [x] **DV-17 P0 [MIN]** `goNowReasons`, `emergencyNumbers` (empty at G1), and the Go_Now fallback text keys. Dep: DV-14, DV-16. Req: R9.2 to R9.5. Prop: P-DV-7, P-DV-8. Acceptance: property tests including all subsets of unverified quotes.
- [x] **DV-18 P0 [MIN]** `buildClinicCard` and `renderClinicText` (pure), longest urine gap, vomit counts, drink tally hook for P1. Dep: DV-17, SK-42. Req: R10.1 to R10.5. Prop: P-DV-8, P-DV-9. Acceptance: property test against a naive recomputation.
- [ ] **DV-19 P0 Medicine plan wiring.** Use core Dose_Guard, "from your prescription/label" text, `AvoidAdvice` that renders nothing while the rule row is disabled. Dep: SK-31, SK-32, DV-03. Req: R7.1 to R7.3. Prop: P-DV-12. Acceptance: unit test and no-dose schema walk.

## C. Copy and i18n

- [ ] **DV-20 P0 [MIN]** English catalog (plain language, verbs first, quotes as `source-verbatim`, labels, safety framing, "If in doubt, go to hospital now"). Dep: DV-01, SK-50. Req: R13.7, R15.1, R15.3, R15.4. Prop: P-DV-10. Acceptance: copy lint clean; forbidden-word test.
- [ ] **DV-21 P0 [MIN]** Bangla catalog from `docs/clinical/BANGLA-DRAFT.md` and new labels, every clinical key `draft`, same keys as English. Dep: DV-20. Req: R13.1 to R13.5. Prop: P-DV-10. Acceptance: `missingKeys` empty; `pendingReview` true when a clinical key is shown.
- [ ] **DV-22 P0 [MIN]** Bundled Bangla font, digit style default, and the digit property test. Dep: DV-21, SK-51. Req: R13.4, R13.6. Prop: P-DV-13. Acceptance: font renders conjuncts in Chromium and WebKit screenshots; font license recorded in `docs/THIRD-PARTY.md` (ask the conductor to merge that file).
- [ ] **DV-23 P1 Copy lint rules for this app.** Forbidden words in en and bn, dose units, medicine names, em dashes; wire into `tools/checks` (ask Guardrails, SR-5). Dep: DV-21. Req: R15.3. Prop: P-DV-10. Acceptance: a deliberately bad string fails.

## D. Theme and screens

- [ ] **DV-30 P0 [MIN]** Night and day themes (design section 5), `contrastReport` tests, red-token discipline test. Dep: SK-60. Req: R14.1, R14.2, R14.4. Prop: P-DV-11. Acceptance: all pairs pass AA; a stray red token reference fails the lint.
- [ ] **DV-31 P0 [MIN]** `config.ts` and `main.ts`: `AppConfig` with rules, catalogs, themes, scenario list, first-run text; Go_Now in `helpSlot`. Dep: DV-12 to DV-17, DV-20, DV-30, SK-61. Req: R9.1, R15.1, R17.5. Acceptance: app mounts offline; Go_Now visible on every route; About lists each rule and its enabled state.
- [x] **DV-32 P0 [MIN]** Patient setup screens (name, age group, fever date, tap budget, no weight). Dep: DV-10, DV-31, SK-62. Req: R1.1 to R1.6. Acceptance: e2e E-DV-1 setup part; at most 6 taps.
- [x] **DV-33 P0 [MIN]** Home and timeline screen (Illness_Day, day tiles with shapes, heightened-watch banner, last check time). Dep: DV-12, DV-32. Req: R2.1 to R2.5. Acceptance: screenshot at 390x844 and 1280x800 in both themes saved to `docs/demo/screens/`.
- [ ] **DV-34 P0 [MIN]** Temperature log screen and the "The fever has come down" confirm flow. Dep: DV-13, DV-33. Req: R3.1, R3.2, R3.7. Acceptance: e2e E-DV-2 up to the break.
- [x] **DV-35 P0 [MIN]** Critical_Watch signature screen: hourglass and lantern SVG, elapsed text, 24 h and 48 h markers (when Q-001 enabled), Q-005 and Q-002 quotes, check interval chooser with no preselected value, forced first check. Dep: DV-13, DV-34, SR-1 workaround. Req: R3.3 to R3.6, R3.8, R14.3. Prop: P-DV-2. Acceptance: e2e E-DV-2 complete; reduced motion shows a static drawing; no color change at 24 h or 48 h.
- [x] **DV-36 P0 [MIN]** Warning-sign check screen (three-state answers, generic item, generic prompt, verbatim item text with Bangla draft beside it). Dep: DV-16, DV-33. Req: R4.1 to R4.6. Prop: P-DV-4. Acceptance: e2e E-DV-3 up to Go_Now.
- [x] **DV-37 P0 [MIN]** Urine and vomit one-tap screens with counts (1 h, 6 h), blood flag, record-only urine label, "Why am I seeing this?" for vomit Alerts. Dep: DV-14, DV-15, DV-33. Req: R5.1, R5.3, R5.5, R6.1, R6.4. Acceptance: e2e E-DV-4 in demo.
- [x] **DV-38 P0 [MIN]** Go_Now screen: reasons list, local-number text, bring-the-phone line, no hospital names, bilingual label, works with no alert. Dep: DV-17, DV-31. Req: R9.1 to R9.6. Prop: P-DV-7, P-DV-8. Acceptance: e2e E-DV-6; open under 1 s offline.
- [x] **DV-39 P0 [MIN]** Clinic_Card screen: bilingual layout, "as of", share as text, print stylesheet, draft notice on the Bangla side. Dep: DV-18, DV-38. Req: R10.1 to R10.5. Prop: P-DV-9. Acceptance: e2e E-DV-3 complete; print preview screenshot in both languages.
- [ ] **DV-40 P0 Medicines screen.** Plan form with "from your prescription/label", dose sheet, override with reason. Dep: DV-19, SK-63. Req: R7.1 to R7.3. Acceptance: e2e check that a too-soon dose is blocked and no default interval appears.
- [ ] **DV-41 P0 [MIN]** About and first run: what it does and does not do, "If in doubt, go to hospital now", rules list with quote ids and enabled state, alerts-only-when-open note. Dep: DV-31, SK-65. Req: R15.1, R15.2, R15.4, R17.5. Acceptance: e2e E-DV-1; copy lint clean.
- [ ] **DV-42 P0 Language and digit toggle placement.** Bangla default, English one tap away on every screen, notice for drafts. Dep: DV-21, DV-31. Req: R13.1, R13.3, R13.4. Prop: P-DV-10. Acceptance: e2e E-DV-5.

## E. Demo

- [ ] **DV-50 P0 Scenario "Day 4: the fever breaks".** Fixture with moments: `day1`, `day3`, `break`, `vomit3`, `urine-gap`, `go-now`; behaves the same with the shipped rules and with Q-017 enabled. Dep: DV-35, DV-37, DV-38, SK-70, SR-7 workaround. Req: R16.1 to R16.6. Prop: P-DV-15. Acceptance: scenario test; e2e E-DV-7 for each link.

## F. Hardening, P1 and P2

- [ ] **DV-60 P0 [MIN]** Verified-only property tests and the CI hook (`tools/checks/citations.mjs` use or app-local script per SR-5). Dep: DV-01, DV-03, DV-31. Req: R17.1, R17.4. Prop: P-DV-6, P-DV-7. Acceptance: 1,000 runs; flipping a quote in a test copy breaks or disables the item; build fails if an enabled rule cites an unverified quote.
- [ ] **DV-61 P0 [MIN]** Theme contrast, accessibility scan and touch-target audit of every P0 screen in both languages and themes. Dep: DV-33 to DV-42. Req: R14.2, R14.5, R18.5. Prop: P-DV-11. Acceptance: zero serious or critical axe findings (E-DV-8).
- [ ] **DV-62 P0 [MIN]** Offline and network silence e2e plus performance budget (size check, 5,000-event timing). Dep: DV-31, SK-05, SK-43. Req: R18.1 to R18.4. Prop: P-DV-16. Acceptance: E-DV-6; 200 KB gz cap; 100 ms bound.
- [ ] **DV-63 P0 Degraded-mode drill.** A script that builds the app with all disabled-register quotes unverified and with an extra random subset of verified ones flipped, then runs E-DV-3 and E-DV-6 against it. Dep: DV-60, DV-62. Req: R17.2, R17.3. Prop: P-DV-7. Acceptance: Go_Now and the generic check work in every case.
- [ ] **DV-64 P0 Enable verified quotes as they land.** For each new verified quote from DV-02: flip `enabled`, regenerate citations, add a test, add a Bangla draft row, log in devlog. One dispatch per batch, never an unverified flip. Dep: DV-02, DV-60. Req: R17.4. Acceptance: P-DV-6 still passes.
- [ ] **DV-65 P0 Human-style QA lists.** For G5: tap through the app as a tired caregiver (rotate, resize, offline, switch language, undo a mistaken fever break) and file tasks. Dep: DV-50. Req: R3.7, R13, R14. Acceptance: report in `docs/run/runs/DV-65.md`.
- [ ] **DV-70 P1 Fluids tally.** `drink` event, one-tap log, 24 h count, card line. Dep: DV-10, DV-39. Req: R8.1 to R8.3. Acceptance: unit test and card test.
- [ ] **DV-71 P1 Family overview.** Multi-patient switcher, `overviewOrder`, Go_Now picker. Dep: SK-71, DV-38. Req: R12.1 to R12.4. Prop: P-DV-14. Acceptance: property test; e2e with two Patients.
- [ ] **DV-72 P1 Day theme polish and screenshot set.** Both themes at 390x844 and 1280x800 for every P0 screen into `docs/demo/screens/` (ask the Release lane to merge if not owned). Dep: DV-61. Req: R14. Acceptance: files exist; the critic compares with Witching Hour.
- [ ] **DV-80 P2 Lab results.** `lab` events, list view, no interpretation. Dep: DV-10, DV-39. Req: R11.1, R11.2. Acceptance: unit test; card shows labs; no threshold text.
- [ ] **DV-81 P2 Printable large-type Go_Now sheet.** One page, Bangla and English. Dep: DV-39. Req: R9, R10. Acceptance: print preview screenshot.

## Minimal P0 set (compression, build-system)

Run only these if G5 slips past 2026-12-04 10:00: DV-01, DV-02, DV-03, DV-10 to DV-18, DV-20 to DV-22, DV-30 to DV-39, DV-41, DV-60 to DV-62. This set needs only quotes that are already verified (Q-001, Q-002, Q-003, Q-004, Q-005, Q-006, Q-007, Q-008) and degrades safely when any other quote is unverified (R17.3).

## Dependency order (critical path)

SK-02 and SK-08 (interface freeze) -> DV-01 -> DV-10 -> DV-11, DV-14, DV-15, DV-16 -> DV-12, DV-13 -> DV-17 -> DV-18 -> DV-31 -> DV-32 to DV-39 -> DV-50 -> DV-60 to DV-63 -> DV-65. DV-02 runs in parallel from now and feeds DV-64.

## Traceability (requirement to property to task)

| Req | Property | Tasks |
|---|---|---|
| R1 | P-DV-1, P-DV-12 | DV-10, DV-11, DV-32 |
| R2 | P-DV-1 | DV-11, DV-12, DV-33 |
| R3 | P-DV-2, P-DV-17 | DV-13, DV-34, DV-35 |
| R4 | P-DV-4 | DV-16, DV-36 |
| R5 | P-DV-5 | DV-15, DV-37 |
| R6 | P-DV-3 | DV-14, DV-37 |
| R7 | P-DV-12 | DV-19, DV-40 |
| R8 | none (unit) | DV-70 |
| R9 | P-DV-7, P-DV-8 | DV-17, DV-38 |
| R10 | P-DV-8, P-DV-9 | DV-18, DV-39 |
| R11 | none (unit) | DV-80 |
| R12 | P-DV-14 | DV-71 |
| R13 | P-DV-10, P-DV-13 | DV-20 to DV-23, DV-42 |
| R14 | P-DV-11 | DV-30, DV-35, DV-61 |
| R15 | P-DV-10 | DV-20, DV-41 |
| R16 | P-DV-15 | DV-50 |
| R17 | P-DV-6, P-DV-7 | DV-01, DV-03, DV-60, DV-63, DV-64 |
| R18 | P-DV-16 | DV-61, DV-62 |
