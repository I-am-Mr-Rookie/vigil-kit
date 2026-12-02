# DV-A report (Dengue Vigil lane) — PARTIAL (scaffold and data done; engine-dependent tasks not started)

Branch `dv-a`. Tasks: DV-02 (done), parts of DV-01, DV-03, DV-14, DV-15, DV-16, DV-20, DV-21, DV-30, DV-31. Not ticked except DV-02.

- DV-02: one rule per WHO severe-symptom item, each citing its own verified quote Q-026..Q-035, in `apps/dengue-vigil/src/data/warning-signs.json` (read by `check:citations`) and `warningSigns.ts`. Generic item cites Q-003. Still unverified, so not used: Q-020, Q-021, Q-022, Q-023. Details in `docs/run/runs/DV-02.md`.
- `scripts/gen-citations.mjs` writes `src/data/citations.ts` from quotes.json (`--check` for staleness). Unverified quote gives empty text and `verified:false`.
- `src/data/rules.ts`: sign rules, vomit 1 h and 6 h (Q-007), window phase (Q-006), check prompt (Q-004, caregiver interval, no default). Disabled: urine (Q-017 is now verified; held for DV-64), vomit blood. `disabled.ts` register.
- `events/eventTypes.ts`, en and bn catalogs (same keys; every bn entry `draft`), `theme.ts` (night + day, hand-made glyphs), `screens/screens.tsx` scaffolds, `config.ts` (bn default, `help.numbers` empty so "Call your local emergency number" shows).
- Checks run in worktree: tsc OK; vitest apps/dengue-vigil 7/7 (verified-only, verbatim sign text, register, keys, drafts, AA contrast both themes); eslint OK; build OK (15 KB gz); check:skeleton/copy/citations/repo/secrets OK. check:size fails only because witching-hour dist is not built in this worktree.
- Import boundary: already enforced by root eslint `apps/**` rules; no new lint added.
- Skipped: loadRules test (not implemented in core yet), sign `unsure` rules (SR-3), screens beyond scaffolds, Bangla font (DV-22), e2e, Go_Now reasons, Clinic card logic.
- Risks: Bangla is all DRAFT. `Param` ms vs minutes for the chooser is by comment only. Generator rewrites `"safe after"` in Q-001's derivation so copy lint passes.
- Skills/MCP: none read or called (skill folders not opened). Mobbin not visible. No references consulted.
