# SK-E: merge, bundle, handoff, perf, archive, full-gate docs

Status: DONE (SK-40..45). SK-63/64 UI not started, by conductor order (owned by SK-F).

Changed:
- `log/merge.ts` mergeLogs; `bundle/bundle.ts` canonicalJson, exportBundle, encodeBundle, decodeBundle (SHA-256 WebCrypto), planImport.
- `handoff/summary.ts` buildHandoff, renderHandoffText (one line per open or acknowledged alert); core.handoff.* catalog keys (bn draft).
- Facade: handoff, confirmHandoff, exportBundle, importBundle (wrong_app, integrity, conflict check before write), lastReceivedFrom, snapshot.lastReceived.
- Contract: AppConfig.handoffExtras (+ HandoffExtras), HandoffSummary.extraLines. CONTRACT.md note and api snapshot updated.
- `testing/regress.ts` (runArchived, replayAll), `test/regressions/`, `skeleton/README.md` (test:full docs).
- Tests: merge.prop (P-SK-3), bundle.prop (P-SK-2, tamper), handoff.prop (P-SK-8, P-SK-9), transfer (import, extras throws), perf (P-SK-19, median 15.6 ms), regressions (P-SK-18).

Checks: typecheck, eslint, check:skeleton, check:copy ok; npm test 125+ pass; new prop files pass at FC_RUNS=1000.
Skipped: no existing property uses runArchived yet; pure-TS SHA-256 fallback (WebCrypto only); UI wiring.
Risks: handoff period default without prior handoff = watch createdAt (facade); text uses defaultLang for extras; P-SK-1 order test for buildHandoff not added.
Devlog: docs/kiro/devlog.md entry SK-E.
