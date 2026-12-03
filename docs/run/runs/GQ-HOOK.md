# GQ-HOOK: DONE
Hooks: 3 existing `.kiro.hook` files checked, format valid (fileEdited + runCommand). No change needed.
Added: `docs/kiro/hooks.md` (table, live demo steps, revert, honesty note); opt-in `--qmarks` in `tools/checks/copy.mjs`, script `check:qmarks`, one test in `tools/checks/checks.test.ts`.
Checks: standalone bad temp samples exit 1 with readable messages (em dash, "is safe", "feed"); clean sample exit 0.
Repo: check:copy, check:skeleton, check:citations ok; vitest tools/checks 23/23.
Real catches: none by hooks (devlog, evidence map, git log). Not invented.
Finding: `--qmarks` flags 13 corrupt `?` runs in `apps/dengue-vigil/src/data/citations.ts` (derivation notes, lines 107-165). Not fixed (not my path). Owner: Dengue/Clinical lane. Then enable the flag in check:copy.
Skipped: running the hooks inside the Kiro IDE (no IDE here, low memory); full CI not run locally.
