# DV-B report (Dengue Vigil lane): PARTIAL (logic, tests, screens done; not browser-reachable)

Branch `dv-b`, PR #23. Ticked: DV-11, DV-13, DV-14, DV-17, DV-18.

- Logic: `events/illnessDay.ts`, `events/criticalWatch.ts` (no closed state; markers only if Q-001 verified), `logic/goNow.ts`, `logic/clinicCard.ts` (pure), `data/emergency.ts` (shown only if verified; Q-022/Q-023 are not, so "Call your local emergency number").
- Urine rule `dv.urine.gap` now enabled (Q-017 verified, 4 h earliest bound), register and data test updated (DV-64).
- sign_check now has `answers` (all flagged) and `unsure` (subset): core checklist fields only accept id lists, so yes and not sure both open Go_Now.
- Screens (`screens/screens.tsx`, `meds.tsx`): Home with day tiles, urine/vomit one-tap and counts, temperature, fever-break confirm; Watch (hourglass, elapsed, 24/48 h text markers, first check forced, interval chooser with no preselection); sign check; bilingual clinic card with copy; medicines on core Dose_Guard with override reason. en and bn keys equal; bn all draft.
- Checks (worktree): tsc, eslint, vitest apps/dengue-vigil 24/24 (FC_RUNS=50), build 13 KB gz, check:skeleton/copy/citations/repo/secrets ok. Full-mode (1,000) and check:size not run (memory).
- Tests: logic.test.ts (P-DV-1,2,3,4,5,7,8,9,17), catalog.test.ts (P-DV-10,13).
- Skipped: browser/e2e and screenshots; language toggle and About/first-run wiring (core mountApp is still a placeholder: no Vigil, no config.screens, no LanguageToggle, SK-61/65 open); Bangla font (DV-22); multi-patient (DV-71); degraded-mode drill (DV-63); DV-15/16/36/37 not ticked (no UI test yet).
- Risks: screens are typechecked only, never rendered. Chosen sign-check interval is not read back after reload (snapshot lacks caregiver params). Setup logs fever start as now (no backdating). Nothing read from skill folders or MCP.
