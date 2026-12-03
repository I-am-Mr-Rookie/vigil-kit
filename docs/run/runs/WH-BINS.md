# WH-BINS: bins property counterexample

Status: DONE
- Seed: -1302283137 (path 18:1:3). Test: `P-WH-5 ... counts each crying start in exactly one bin`, apps/witching-hour/test/bins.test.ts.
- Reproduced: yes, same seed, same failure (fast-check, `--mode full`).
- Shrunk input: `[{"t":"wh.cry_start","at":0}]` with now = 7 days (start is exactly now - 7 days). Got 0 counted, expected 1.
- Verdict: real bug in `dayBins` (apps/witching-hour/src/domain/bins.ts), not the generator. Range [0, now-1 min] is valid.
- Root cause: `cryCount` used (lo, hi] bins. `overlap` for minutes uses [lo, hi). An event at exactly the oldest bin's lower edge fell in no bin.
- Fix: bins are [lo, hi); bin 0 also takes an event at exactly now. Property and generator unchanged.
- Regression: apps/witching-hour/test/regressions/wh-bins-cry-start-at-window-edge.json (shape of skeleton/testing/regress.ts Archived), replayed by a plain test. Not in skeleton/test/regressions: that replay throws on names with no registered property.
- Checks: bins.test.ts at 1000 runs (`vitest run --mode full`): 8/8 pass. typecheck, lint pass. check:size needs a build; not run.
- Skipped: full suite, e2e. Risk: low; one boundary changed.
- Fix commit: on branch wh-bins (see PR).
