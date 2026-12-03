# WH-E: Witching Hour bins, week view, demo, e2e
Status: DONE (PR #38, branch wh-e; CI verify and e2e green)
(a) Bottle: own sheet, steps +/-1, +/-5, +/-25, starts empty, no presets (Bottle.tsx).
(b) WH-09 domain/bins.ts (7 x 24 h bins, crying count and minutes, sleep minutes) with reference-model property tests. WH-21: Night tab 'Your baby's last 7 days', text rows plus bars, own log only, no norm or target.
(c) WH-11 domain/ageBand.ts: birth date (caregiver-entered, More) pre-fills the under-3-months question on the temperature sheet only. Future or missing date gives no pre-fill. Replaced weeksOld with birthY/M/D.
(d) Q-024 (put baby down safely) and Q-039 (never shake) shown verbatim with NHS link in More. Get help list unchanged (Q-011, Q-012 only). gen-citations now includes both.
(e) F4: e2e reload right after Start; 500 ms wait removed from the old test.
(f) WH-28 demo: link 'Demo night for judges' on Home, ?demo=1 mounts the same app on a memory store with FakeClock 2026-12-03 03:00 Dhaka (data/scenario.ts). Real IndexedDB never opened. Seeded plan 2 h ago blocks a new dose. Banner with 'Leave demo'.
(g) e2e/p0.spec.mjs: reload, bottle, birth date + quotes, week view, demo (offline, silent, real data intact), 360x640, axe on 8 screens (found and fixed link contrast).
(h) 360x640: log buttons >=56 px, tabs inside width, help in view. Feed row starts at y=213 (33%), only the last row is below 40%; WH-12 'bottom 40%' not met for the first row. Ticked WH-09, WH-11, WH-21, WH-28 only.
(i) Screenshots in docs/demo/screens: wh-demo-home-1280, wh-night-week-390, wh-demo-dose-blocked-390, wh-bottle-steps-390, wh-more-coping-390 (older wh-*-390x844 set not refreshed; wh-more-coping shot was taken before scroll).
Checks: tsc ok (DV e2e type errors only because @playwright/test is not installed locally), eslint ok, npm test 176/176, build WH 36 KB gz, npm run check ok.
Not done: Bangla, wet-diaper tally WH-22, WH-24..26, WebKit, live URL run, full 1000-run suite. Tools: Playwright MCP (localhost). Risk: core startDemo is still a stub, so the demo is app-owned; the 7-day view counts voided events as shown by snapshot.
