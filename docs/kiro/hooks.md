# Kiro hooks: what exists, how to demo, what is honest

## 2026-12-04: moved to the v1 hook format

The old `.kiro.hook` files are the IDE 0.x format. Kiro CLI V3 loads `.kiro/hooks/*.json`. The same three on-save checks now live in `vk-guardrails.json`, plus `vk-session.json` (SessionStart) and `vk-gates.json` (SubagentStop on vk-builder: typecheck and copy lint). The three old `.kiro.hook` files are removed. CI caught that the hook test still read the old files; it now checks the v1 files.

Did any hook fire in UI2-K0? Only SessionStart has evidence: its `git status --short --branch` output was in the orchestrator's context at session start. The run produced no hook log. The SubagentStop gates on vk-builder and the on-save checks left no visible output, so they are not claimed. Nothing was caught.


Status: three hooks are defined in `.kiro/hooks/`. **No hook has fired on a real problem during this build.** Checked: `docs/kiro/devlog.md` (07:10 entry), `docs/kiro/evidence-map.md` row 5, `git log`. The steps below are a **demonstration test**. Log a catch only if it really happens.

## The hooks

All three use the Kiro hook format (`.kiro.hook` JSON): `when.type = fileEdited` (runs on save) and `then.type = runCommand`.

| Hook file | Watches | Runs |
|---|---|---|
| `vocab-on-save.kiro.hook` | `skeleton/**/*` | `npm run check:skeleton` |
| `copy-lint-on-save.kiro.hook` | `apps/*/src/**/*.{json,ts,tsx}`, `README.md`, `docs/devpost/**`, `docs/demo/**` | `npm run check:copy` |
| `guard-clinical-data-post.kiro.hook` | `apps/*/src/data/**/*`, `docs/clinical/**` | `npm run check:citations` |

A hook shows the command output after the save. It does not undo the edit. You revert it.

## Standalone proof (run 2026-12-03, bad samples in a temp folder, not tracked)

| Sample | Command | Result |
|---|---|---|
| `{"a":"This is safe after a day <em dash> wait"}` in `apps/demo/src/copy.json` | `node tools/checks/copy.mjs --root <tmp>` | exit 1: `[reassurance] "is safe"`, `[style] em dash` |
| `export const feed = 1;` in `skeleton/x.ts` | `node tools/checks/skeleton.mjs --root <tmp>` | exit 1: `[vocab] app word "feed"` |
| `export const item = 1;` | same | exit 0: `check:skeleton: ok` |
| Repo as is | `npm run check:copy`, `check:skeleton`, `check:citations` | all `ok` |

The tests in `tools/checks/checks.test.ts` also cover these. A test is not a catch.

## Live demo steps (demonstration test)

Skeleton hook:
1. Open `skeleton/` and any `.ts` file there, for example `skeleton/index.ts`.
2. Add a line: `export const feed = 1;`
3. Save (Ctrl+S).
4. Expect: hook `vocab-on-save` runs and shows `check:skeleton: skeleton/index.ts:<line> [vocab] app word "feed"` and `FAILED with 1 finding(s)`.
5. Revert: delete the line and save. Expect `check:skeleton: ok`. Or `git checkout -- skeleton/index.ts`.

Copy hook:
1. Open `apps/witching-hour/src/copy/en.ts`.
2. Change `"If in doubt, seek care now."` to `"This is safe after a day."`
3. Save.
4. Expect: hook `copy-lint-on-save` shows `[reassurance] "is safe"` and FAILED. (An em dash gives `[style] em dash`.)
5. Revert: `git checkout -- apps/witching-hour/src/copy/en.ts`.

Say on camera: "this is a demonstration, planted on purpose."

## Added check: runs of "?" (gap noted by CL-03)

`node tools/checks/copy.mjs --qmarks` (`npm run check:qmarks`) fails any text with 3 or more `?` in a row. That is what a non-UTF-8 save leaves where Bangla letters were. It is opt-in, not in `npm run check`, because it finds real damage today: 13 derivation notes in `apps/dengue-vigil/src/data/citations.ts` (lines 107 to 165) hold `????` runs. README line 81 holds `?????` on purpose (it quotes the QA finding). Once the data is restored, add `--qmarks` to the `check:copy` script and the README line to an exemption. Test: `checks.test.ts`, "fails a run of question marks".
