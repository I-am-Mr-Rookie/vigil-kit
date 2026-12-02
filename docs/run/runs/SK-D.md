# SK-D: Core rule engine, reference model, plans, Dose_Guard

Status: DONE. Lane: Core. Tasks: SK-20, 21, 22, 23, 24, 25, 26, 30, 31, 32 (ticked in tasks.md).

Changed:
- `rules/load.ts` (loadRules: citation gate, duplicates, kind, message key), `rules/engine.ts` (evaluate: six kinds, episodes, ack, needsInput, phases, ordering), `dose/guard.ts` (plansOf, checkDose, doseViolations), `dose/alerts.ts` (urgent core.dose.violation alerts).
- Facade: savePlan, logDose (block, override with reason), acknowledge, setCaregiverParam, snapshot, watch\$ (change trigger plus 30 s tick).
- `testing/reference.ts` reference model; tests: engine.prop (P-SK-5, 10, 17), rules (P-SK-12, 15, kinds), dose.prop (P-SK-6, 7, plans, ack, watch\$).
- Contract: R16 type extensions (elapsed selector list, tri-state checklist), caregiver params in minutes; CONTRACT.md note and api snapshot updated.

Checks (worktree): typecheck, lint, npm test (102 pass), check:skeleton/copy/citations ok; engine, rules, dose files pass in full mode (1,000 cases, 24 tests).
Mutation check (once): planted count-window edge bug and dose max off-by-one were caught with shrunk counterexamples; planted elapsed resolve-at-fire-time bug was not hit by 1,000 random cases, so it is now a fixed unit test.
Skipped: Bangla/UI wiring, handoff (SK-4x). Not run: build, e2e.
Risks: count rules need a first qualifying event to start (no event, no episode); threshold/checklist alerts are keyed by the first event of a run; invalid rules are dropped at runtime without a UI notice.
Devlog: docs/kiro/devlog.md entry SK-D.
