# Tasks: Vigil_Core (`/skeleton`)

Tags: **P0** required, **P1** wanted, **P2** if ahead. Each task is sized for one 30 to 60 minute dispatch. `Dep` lists task ids that must be merged first. `Req` links to `requirements.md`. `Prop` links to `design.md` section 6. Lane: Core owns `/skeleton/**`; Guardrails owns `tools/**`, CI, e2e, `.kiro/hooks/**`; Release owns deploy.

Baseline plan (default, not a fallback): drop all skeleton P2 tasks (SK-81, SK-82) and use file export and import as the phone-to-phone transfer (SK-72 QR stays P1 and is the first P1 cut). Serialize SK-01 to SK-08 first; run Playwright and full property runs one at a time on this host.

Order: walking skeleton first (A), then core logic (B to F), UI (G), transfer and extras (H), proof and docs (I).

## A. Walking skeleton (G2)

- [ ] **SK-01 P0** Workspace and tooling. Root `package.json` with workspaces (`skeleton`, `apps/*`, `tools`), `.nvmrc`, `engines`, `tsconfig.base.json` (strict set from design 1), ESLint with the ban list (`any`, ts-ignore, `Date.now`, `Math.random`, cross-imports), Vitest, fast-check, `FC_RUNS` env. Scripts: `typecheck`, `test:fast`, `test:full`, `build`, `check`. Dep: none. Req: R13.1, tech steering. Acceptance: fresh clone, `npm ci`, `npm run typecheck` and `npm run test:fast` pass on an empty skeleton.
- [ ] **SK-02 P0** Public interface stubs. Create `skeleton/src/**` with the exact types and function signatures of design section 3 (bodies throw `not implemented` only where unavoidable), and `index.ts`. `constants.ts`. Dep: SK-01. Req: R13.2, R16. Acceptance: signatures include design 3.14 (`handoffExtras`, `langs`, `date`, selector lists, tri-state checklist, `HelpConfig`, `FirstRunConfig`); `tsc` passes; both app stewards can import `@vigil/core` types.
- [ ] **SK-03 P0** Vocabulary, number, and import check in `tools/checks` (Guardrails lane). `forbidden-words.json`, TypeScript-API scanner, planted-word and planted-number fixtures proving the check fails (labeled as tests of the check). Wire to `npm run check`. Dep: SK-01. Req: R13.1. Prop: none. Acceptance: passes on skeleton, fails on fixtures.
- [ ] **SK-04 P0** `mountApp` shell with an empty `AppConfig`, Preact, one placeholder screen, theme variables, and a neutral test theme. Dep: SK-02. Req: R11.4, R13.2. Acceptance: a stub app renders in a browser.
- [ ] **SK-05 P0** PWA plugin and service worker: precache manifest from the Vite build, offline fallback, update-ready flow, manifest and icon slots supplied by the app. Dep: SK-04. Req: R8.1, R8.2, R8.4. Acceptance: Playwright loads the stub app, goes offline, reloads, still works.
- [ ] **SK-06 P0** Static serving and health: `tools/serve` (tiny Node static server with cache headers: hashed assets immutable, `index.html` and `sw.js` no-cache, `/healthz`). Dep: SK-04. Req: tech steering Hosting. Acceptance: `npm run preview` works; used by the Release lane for Railway.
- [ ] **SK-07 P0** Size check `tools/checks/size.mjs` (â‰¤200 KB gz first-load JS per app) and CI workflow `ci.yml` (typecheck, tests fast, checks, build both apps). Dep: SK-03, SK-04. Req: tech steering Performance, Reproducibility. Acceptance: green run on GitHub.
- [ ] **SK-08 P0** Interface freeze note: add `skeleton/CONTRACT.md` listing exported names and version `1`; a test (`api-surface.test.ts`) snapshots the exported names so a change fails loudly. Dep: SK-02. Req: R13.2, R16.7. Acceptance: snapshot test passes. Freeze includes the section 3.14 hooks.

Gate: G2 minimum list: SK-01, SK-02, SK-04, SK-05, SK-06, SK-08 merged and the Release lane has both shells deployed. SK-03 and SK-07 (Guardrails lane) follow as soon as ready and must be green before G3.

## B. Time, model, log (G3)

- [x] **SK-10 P0** Clock, FakeClock, IdSource, `compareEvents`, brand constructors. Dep: SK-02. Req: R9.3, R1.1. Prop: P-SK-4 (clock spy part). Acceptance: unit tests, ESLint bans hold.
- [x] **SK-11 P0** `testing/` package: arbitraries (`arbEvents`, `arbShuffleOf`, `arbTimeline`, `arbRuleSpec`, `arbPlan`), `FakeClock` re-export, memory store re-export. Dep: SK-10. Req: R15.1. Acceptance: arbitraries generate boundary-heavy data; used by later tasks.
- [x] **SK-12 P0** Memory store and IndexedDB store with atomic `append`, meta, `subscribe`, migrations, `deleteAll`. Dep: SK-10. Req: R1.1, R1.7, R8.4, R8.5. Prop: P-SK-13. Acceptance: shared store contract tests run against both; IDB tested in Playwright and with `fake-indexeddb` (dev dependency) in Vitest.
- [x] **SK-13 P0** Event validation and `effectiveEvents` (voids, pending voids, ordering). Dep: SK-10. Req: R1.2, R1.3, R1.6, R2.2. Prop: P-SK-10, P-SK-14. Acceptance: both property tests pass at 1,000 runs.
- [x] **SK-14 P0** `createVigil` log path: `log`, `undo`, future-skew check, reserved-type rejection, undo window constant, `core.handoff`. Dep: SK-12, SK-13. Req: R1.1, R1.4, R1.5. Prop: P-SK-13, P-SK-14. Acceptance: tests pass; undo records a void.
- [x] **SK-15 P0** Projections (`projectionAt`) including future-skew clamp. Dep: SK-13. Req: R2.1, R2.2. Prop: P-SK-1, P-SK-4, P-SK-11 (countIn). Acceptance: property tests pass.
- [x] **SK-16 P0** Time formatting: relative and absolute strings, digit style, tz offset handling. Dep: SK-10. Req: R9.1, R9.2, R9.4, R12.4. Prop: P-SK-9 (formatting-only part). Acceptance: unit tests for English and Bangla digits.

## C. Rules and alerts (G3)

- [x] **SK-20 P0** Rule types and `loadRules` (citation completeness, unverified, duplicate ids, unknown message key, enabled flag). Dep: SK-02. Req: R3.2, R3.6. Prop: P-SK-15. Acceptance: property test rejects any empty field and names it.
- [x] **SK-21 P0** Rule kinds `elapsed`, `interval`, `count` with episodes. Dep: SK-15, SK-20. Req: R3.1, R4.1, R4.3. Prop: P-SK-5, P-SK-11, P-SK-12. Acceptance: tests pass.
- [x] **SK-22 P0** Rule kinds `threshold`, `checklist`, `phase`. Dep: SK-21. Req: R3.1, R16.4, R16.5. Prop: P-SK-5. Acceptance: tests pass, including selector lists and tri-state checklist with cause ids.
- [x] **SK-23 P0** Reference model `testing/reference.ts` and the engine-vs-reference property across all kinds. Dep: SK-21, SK-22. Req: R3.3. Prop: P-SK-5. Acceptance: â‰¥1,000 cases pass; a deliberately planted engine bug is caught (mutation check done once and logged).
- [x] **SK-24 P0** `evaluate`: ordering, caregiver-param binding and `needsInput`, ack from `core.ack` events, `acknowledge` in the facade. Dep: SK-21, SK-14. Req: R3.4, R4.1, R4.2, R4.6. Prop: P-SK-15, P-SK-16. Acceptance: tests pass.
- [x] **SK-25 P0** Watch isolation and void re-evaluation properties. Dep: SK-24. Req: R3.5, R10.3. Prop: P-SK-10, P-SK-17. Acceptance: pass at 1,000.
- [x] **SK-26 P0** Refresh loop: `watch$` with 30 s tick and change trigger under 1 s. Dep: SK-24. Req: R2.4. Acceptance: fake-timer test.

## D. Dose_Guard (G3)

- [x] **SK-30 P0** `plansOf`, `savePlan`, plan validation (name, integer gap and max required, no defaults). Dep: SK-14. Req: R5.1. Acceptance: unit tests; no code path supplies a default.
- [x] **SK-31 P0** `checkDose`, `doseViolations`, `logDose` with override and reason. Dep: SK-30. Req: R5.2 to R5.4. Prop: P-SK-6, P-SK-7. Acceptance: both properties pass at 1,000 runs with merged histories.
- [x] **SK-32 P0** Core dose violation alert and citation form `caregiver-plan`, wired into `evaluate` and re-run after import. Dep: SK-31, SK-24. Req: R5.6, R4.6. Prop: P-SK-6, P-SK-16. Acceptance: merged history that breaks the interval yields an urgent alert.

## E. Merge, bundle, handoff (G3)

- [x] **SK-40 P0** `mergeLogs`, `canonicalJson`. Dep: SK-13. Req: R7.2. Prop: P-SK-3, P-SK-1. Acceptance: pass at 1,000.
- [x] **SK-41 P0** Bundle export and decode with SHA-256 (WebCrypto and Node), schema check, wrong-app check, file export and import in the facade (single transaction), `lastReceivedFrom`. Dep: SK-40, SK-12. Req: R7.1, R7.3, R7.5. Prop: P-SK-2, P-SK-13. Acceptance: tampered bundle rejected with no change.
- [x] **SK-42 P0** `buildHandoff` and `renderHandoffText`, `confirmHandoff`. Dep: SK-24, SK-31. Req: R6.1, R6.2, R6.4, R6.5, R16.1. Prop: P-SK-8, P-SK-9. Acceptance: no alert dropped at 1,000 runs, also when `handoffExtras` returns many lines or throws.
- [ ] **SK-43 P0** Performance test over 5,000 events and a representative neutral rule set. Dep: SK-42. Req: R2.3. Prop: P-SK-19. Acceptance: median under 100 ms.
- [ ] **SK-44 P0** Counterexample archive and replay test. Dep: SK-23. Req: R15.3. Prop: P-SK-18. Acceptance: any failing property writes a JSON file; a planted example replays.
- [ ] **SK-45 P0** Full-gate scripts: `test:full` sets `FC_RUNS=1000`, prints seed and shrunk counterexample on failure. Dep: SK-44. Req: R15.2. Acceptance: documented in `README` of `skeleton/`.

Gate: G3 when SK-10 to SK-45 are merged and all of P-SK-1 to P-SK-19 pass at the full count.

## F. i18n (G3)

- [x] **SK-50 P0** Catalog, translator, review status, `missingKeys`, `pendingReview`, language switch state kept in meta. Dep: SK-02. Req: R12.1, R12.2, R12.3, R12.5, R16.2. Prop: P-SK-20. Acceptance: tests pass.
- [x] **SK-51 P0** Digit style and number formatting. Dep: SK-16, SK-50. Req: R12.4. Acceptance: unit tests.

## G. UI primitives (G3 to G4)

- [x] **SK-60 P0** Theme tokens, `applyTheme`, `contrastReport`, neutral test theme, severity shape markers. Dep: SK-04. Req: R11.3, R11.4. Prop: P-SK-21. Acceptance: contrast test passes for the neutral theme.
- [ ] **SK-61 P0** `AppShell`, always-visible `HelpButton` slot, `AlertStack` and `AlertBanner`, `WhyView`. Dep: SK-24, SK-60. Req: R4.4, R4.5, R11.1, R11.2, R16.6. Acceptance: help slot above bottom nav, 56 px, theme toggle; Playwright: urgent alert pinned above content on every route; touch targets measured.
- [x] **SK-62 P0** `Timer`, `LogButton`, `LogSheet`, `UndoBar`. Dep: SK-14, SK-60. Req: R1.5, R11.1, R11.2. Acceptance: tap logs with no keyboard; undo within 10 s.
- [ ] **SK-63 P0** `PlanForm`, `DoseSheet`, override reason flow. Dep: SK-31, SK-62. Req: R5.1, R5.3, R5.4. Acceptance: Playwright: block shows who, when, next allowed time.
- [ ] **SK-64 P0** `HandoffView` (copy, share, print), `Transfer` (file export, import with report), `LanguageToggle`, `DigitStyleToggle`, `ReviewNotice`. Dep: SK-41, SK-42, SK-50. Req: R6.3, R7.1, R7.3, R12.3. Acceptance: copy works offline.
- [ ] **SK-65 P0** `FirstRun`, `About`, `DeleteAll`, offline and closed-app notice, persistence request. Dep: SK-12, SK-61. Req: R8.5, R8.6, R8.7, clinical-safety first run. Acceptance: texts come from `config.firstRun`.
- [ ] **SK-66 P1** `WakeLockToggle`, vibration confirm where supported. Dep: SK-62. Req: R11.5.
- [ ] **SK-67 P0** Accessibility pass on primitives: labels, focus order, reduced motion, axe scan of the stub app. Dep: SK-61 to SK-65. Req: R11.3. Acceptance: zero serious or critical violations.

## H. Demo, multiple watches, transfer extras

- [ ] **SK-70 P0** Demo: `Scenario`, `startDemo` over a memory store, `DemoSession`, link parser, `DemoBar`, "Demo" label, no clock controls on real watches. Dep: SK-14, SK-62. Req: R14.1 to R14.5. Prop: P-SK-4. Acceptance: same link gives identical DOM text twice; real data untouched.
- [ ] **SK-71 P1** Multiple watches: switcher and overview. Dep: SK-25, SK-61. Req: R10.1, R10.2.
- [ ] **SK-72 P1** QR transfer: chunked encode, display, scan, reassemble, with the library decision recorded in `tech.md`. Dep: SK-41, SK-64. Req: R7.4. Compression fallback (file) is already P0.
- [ ] **SK-73 P1** Schema migration test harness: old fixture store opens, migrates, keeps data. Dep: SK-12. Req: R8.4.

## I. Reuse and docs

- [ ] **SK-80 P0** Neutral test app in `skeleton/testing/example` used by Playwright (two neutral event types, one rule, one plan). Dep: SK-61 to SK-65. Req: R13.2. Acceptance: all primitives exercised end to end offline.
- [ ] **SK-81 P2** "Build your own vigil app" guide `docs/BUILD-YOUR-OWN.md`. Dep: SK-80. Req: R13.3.
- [ ] **SK-82 P2** Minimal third non-clinical example app. Dep: SK-81. Req: R13.4.
- [ ] **SK-83 P0** Devlog entries per merged task (Kiro features used, property counterexamples with seeds). Dep: ongoing. Req: R15.3, kiro-evidence steering.

## Traceability (requirement to task to property)

| Req | Tasks | Properties |
|---|---|---|
| R1 | SK-10, 12, 13, 14, 62 | P-SK-13, 14 |
| R2 | SK-13, 15, 26, 43 | P-SK-1, 4, 19 |
| R3 | SK-20 to 25 | P-SK-5, 10, 15 |
| R4 | SK-21, 24, 32, 61 | P-SK-12, 16 |
| R5 | SK-30 to 32, 63 | P-SK-6, 7 |
| R6 | SK-42, 64 | P-SK-8, 9 |
| R7 | SK-40, 41, 64, 72 | P-SK-2, 3 |
| R8 | SK-05, 12, 65, 73 | P-SK-13 |
| R9 | SK-10, 16 | P-SK-9 |
| R10 | SK-25, 71 | P-SK-17 |
| R11 | SK-60 to 67 | P-SK-21 |
| R12 | SK-16, 50, 51, 64 | P-SK-20 |
| R13 | SK-02, 03, 80 to 82 | none (check tool) |
| R14 | SK-70 | P-SK-4 |
| R15 | SK-11, 23, 44, 45 | P-SK-1 to 18 |

## Kiro review log

2026-12-03 04:20 (Asia/Dhaka) | tasks created from design 1.0 | Walking skeleton (A) first to meet G2 at 10:00; core logic split so each property lands with the code it proves.

2026-12-03 04:15 (Asia/Dhaka) | tasks (all) | Added Req ids to SK-08 (R13.2, R16.7) and SK-83 (R15.3); added R16 links to SK-02, SK-22, SK-42, SK-50, SK-61. Added the default compression plan and the G2 minimum list (SK-01, 02, 04, 05, 06, 08). | Critic G1 fixes 3 and 4: freeze must include the hooks WH and DV need; G3 is the tightest gate. | Conductor dispatches in that order; SK-03 and SK-07 move after G2 but before G3.
