# SK-B report
Status: DONE (SK-10..SK-16). Branch `sk-b`.
- SK-10 `deviceIdSource`, `seededIdSource` (clock, FakeClock, compareEvents were already real). SK-11 `testing/arb.ts` (`arbEvents`, `arbVoids`, `arbShuffleOf`, `arbTimeline`, `arbRuleSpec`, `arbPlan`, `arbInstant`, `arbDuration`) plus `memoryStore` re-export.
- SK-12 `memoryStore`, `openIdbStore` (one shared contract suite on both, via `fake-indexeddb`, dev dependency, Apache-2.0, in THIRD-PARTY.md).
- SK-13 `validateEvent`, `effectiveEvents`. SK-14 `createVigil`: `watches`, `createWatch`, `log`, `undo`, `deleteAllData`; the rest still throw `not implemented`. SK-15 `projectionAt`. SK-16: `makeFormatter` came from SK-C (main); I kept only my offset, digit-style and P-SK-9 tests (`format.test.ts`).
Checks: `npx tsc` clean; `npx eslint skeleton` clean; `vitest run skeleton/test` fast 56 pass (typecheck + fast tests after merging main, 2026-12-03); `--mode full` (1,000 runs) 56 pass (typecheck + fast tests after merging main, 2026-12-03). Property tests: P-SK-4 (clock spy), 9 (format part), 10, 11, 13, 14, 1 (projection part).
Surface: `src/index.ts` surface unchanged. `testing/index.ts` gained exports (additive, dev only), snapshot updated.
Decisions: void data key is `target` (in `src/internal.ts`, not public). Event id is `${device}-e${recordedAt}-${counter}` in decimal (base36 needs a bare number; the number check forbids it). Caregiver label comes from meta `caregiver`, empty if unset. Undo is allowed at any time (the 10 s window is a UI offer).
Not done: `confirmHandoff` and the `core.handoff` write path (needs SK-42); IDB tested in Vitest only, no Playwright run; no MigrationTx data access (shortcut noted in code).
Risks: `docs/clinical/check-quotes.mjs` lint errors (console, process) are not mine. Format fallback Bangla strings are draft, not reviewed.
Devlog: docs/kiro/devlog.md (SK-B entry).
