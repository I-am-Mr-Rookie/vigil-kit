# @vigil/core tests

| Command (repo root) | Cases per property | Use |
|---|---|---|
| `npm test` (`test:fast`) | 50 (`FC_RUNS=50`) | on save, merge gate |
| `npm run test:full` | 1,000 (`FC_RUNS=1000`) | full gate, G3 |

`vitest.config.ts` sets `FC_RUNS` from the mode; `fcRuns()` in `skeleton/testing` reads it.

## When a property fails

fast-check prints the **seed**, the **path** and the **shrunk counterexample** in the error. To rerun the same case:
`fc.assert(prop, { seed: <seed>, path: "<path>" })`.

Properties that use `runArchived` (`skeleton/testing/regress.ts`) also write
`skeleton/test/regressions/<name>.json` with the seed, path and counterexample. Commit that file with the fix.
`skeleton/test/regressions.test.ts` replays every file there as a plain test (P-SK-18), so the bug stays fixed.
A file needs its property registered with `registerRegression(name, predicate)` in the test module that owns it.
