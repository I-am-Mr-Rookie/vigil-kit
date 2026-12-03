# WH-F: Witching Hour voided check, layout, WH-22, screenshots
Status: DONE (PR wh-f; CI result in PR)
1. Voided events: could NOT reproduce. `test/voided.test.ts` (fast-check, random log + undo, compared with a run that never logged the undone events) passes for bins, last feed, ghost input, handoff lines, alerts. No counterexample. Reason: the snapshot's `events` and `eval` already go through the skeleton's `effectiveEvents`. The WH-E risk note was wrong. No fix needed; skeleton untouched.
2. WH-12 layout: quick-log grid is now 2 rows x 3, no captions, at the bottom of the screen above nav and help bar. Compact ghost (72 px), When-row and More sit above it. e2e asserts all five buttons at y >= 384 of 640 and >= 56 px. Also fixed demo mode: banner pushed the grid under the nav (min-height now minus banner).
3. WH-22 done: Night tab "Diapers, last 24 hours" counts (diaperCounts.ts). Q-013 (verified) quote shows only with a birth date >= 5 days. e2e covers with and without a date. WH-24 (P2), WH-25 (P2), WH-26 (P2): not done; WH-24 stays disabled (SK-REQ-4 declined), WH-25 needs SK-REQ-2 (declined), WH-26 needs R7.5 change.
4. Screenshots: tools/e2e/shots-wh.mjs; wh-firstrun, help, home, more, night, handoff at 390x844 and 1280x800 refreshed in docs/demo/screens (demo data, dim theme). Older plan, temp, dose-blocked, why, transfer shots not retaken.
Ticked: WH-12, WH-22. Not ticked: WH-13..19 (not verified one by one here).
Checks: typecheck ok, lint ok, npm test 178/178, npm run check ok (WH 36 KB gz), WH e2e 24/24.
Devlog entry appended. Tools: Playwright (local only), skills systematic-debugging, ponytail.
Skipped: full 1000-run suite, WebKit, live URL run. Risk: Bangla not touched; 2 text-only diaper counts have no unit test beyond e2e.
