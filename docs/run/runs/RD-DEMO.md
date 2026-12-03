# RD-DEMO: demo kit, README diagram, dose-guard wording

Status: DONE (PR number in the conductor signal)

Changed:
- New `docs/demo/SCRIPT.md` (263 words counted, 2:40 timeline), `SHOT-LIST.md`, `RECORDING-CHECKLIST.md`, `KIRO-SCREENS.md`. App is on screen at 0:00. The hook moment is a staged trigger on `skeleton/src/index.ts`, labeled as not a catch.
- `README.md`: Mermaid "One core, two apps" plus a table. Measured on main 01427a8: skeleton 45 files, 4,180 lines; Witching Hour 27 files, 1,870 lines; Dengue Vigil 24 files, 2,187 lines (no tests, e2e, scripts). API snapshot: 180 lines, 176 entries (src 118, ui 41, pwa 3, testing 14).
- README, `docs/devpost/story.md`, `testing-instructions.md`: dose guard "blocks, with a logged override"; `?lang=en` and `?lang=bn` links. Removed the Dengue Vigil demo-link TODO (there is no DV demo night).
- `docs/kiro/evidence-map.md`: links to the new checklists. Devlog entry added.

Checks: `node tools/checks/copy.mjs` ok, `citations.mjs` ok (run in the worktree). The live DV bundle contains the language switch (fetched, string check). Not run: full `npm run check`, build, tests (host memory critical; docs-only change). CI runs them on the PR.
Skipped: no Kiro screenshots (only Koushik can), no video, hook firing not tested (hooks run only in the Kiro IDE).
Risk: counts go stale if code changes before freeze; recount before G8. Script timing was estimated from word count, not read aloud.
