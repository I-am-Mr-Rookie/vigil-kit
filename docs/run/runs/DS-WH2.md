# DS-WH2 Witching Hour design polish: DONE

- Lane: Witching Hour. Branch `ds-wh2` from main a8689ef. Owned: `apps/witching-hour/**`, `docs/demo/screens/wh-*` (+ this report, devlog append). Skeleton, DV, clinical files untouched.
- Home gap: the ghost card now takes the spare height (`flex:1 0 auto`) and holds the diaper, sleep and "Feeding now" pills plus the demo link, so all reading sits in one card and When, More and the grid sit together above the dock. Ghost 72 to 96 px, time 44 to 52 px; empty state dims "Nothing yet". Checked at 390x844, 360x640, 1280x800, empty, running and demo.
- Bottom 40%: grid unchanged in place. 390x844: Sleep starts y=541 (line 506). 360x640: y=385 (line 384). First grid row stays above the line, as before (WH-E note).
- Feed end (QA-WH-G4 #4): while a breast feed runs, Home shows "Feed done" (candle fill, check icon) beside More; it disappears after. "Feeding now" pill no longer shows a full date.
- Help list (QA-WH-G4 #3): still the 2 verified NHS items (no new quotes: clinical lane owns docs/clinical). Added via `HelpConfig.extras`: "Where this list comes from" with the NHS link, and "Need a break?" with the verified NHS and RCH coping quotes. Local-number line is boxed and shown right after the list. Coping order: put baby down, never shake, then RCH red flag.
- Leftover defaults fixed: grid tiles turned solid amber with light text on hover or after a tap (core primary hover won); "30 min" and "Medicine" wrapped at 360 px; now nowrap.
- Checked, no default look left: inputs, date input, steppers, choice chips, alerts, Why view, toast, scrollbars, Transfer file control.
- Screens: shots.mjs retakes all wh-* sets, adds wh-home-running, and the 7 old-design shots under their old names (bottle-steps, demo-dose-blocked, demo-home-1280 desktop with context panel, more-coping, night-week, temp-alert, why).
- Checks: typecheck ok; lint ok; `npm test` 30 files / 185 pass; `npm run build` ok; `npm run check` ok (WH 43.6 KB gz); `E2E_APP=witching-hour npm run e2e` 26/26 pass incl. 2 new DS-WH2 tests, axe 0 serious/critical, offline, network silence, perf.
- Not done: hiding core Language and Digits in WH (English only) broke 2 shared harness tests, so reverted; it is a skeleton or harness change. WebKit and live URL not run. Feed done sits just above the bottom 40% line.
- Property-test catch: CI on PR #49 failed P-WH-5 (`bins.test.ts`), shrunk counterexample `[{t:"wh.cry_start",at:0}]`: a crying start exactly 7 days back fell in no bin (count used (lo, hi], minutes use [lo, hi)). Fixed in `src/domain/bins.ts` (same half-open bins, newest bin also holds now) plus a regression test; old code fails it, new passes at FC_RUNS=1000.
- Devlog: entry 2026-12-03 10:05 DS-WH2.
