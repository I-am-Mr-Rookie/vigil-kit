# WH-C: Witching Hour in the real app, browser run
Status: DONE (WH-12..19 run in a real browser; WH-29/30 specs written, not yet run by harness)
Changed: screens/index.tsx (duplicate ghost removed, one-row nav, inputs styled with theme tokens), copy/en.ts (clearer button labels, shorter chips, help title and not-a-full-list line), e2e/journeys.e2e.mjs (7 journeys), 5 screenshots in docs/demo/screens/.
Run by hand (Playwright MCP, 390x844, build + tools/serve, localhost only): first run, one-tap feed + undo, backdate chips, bottle sheet, plan save, second dose blocked with time, Get help now, handoff text.
Bugs found and fixed: (1) ghost drawn twice; (2) Get help now pushed below the fold by a 2-row nav and big ghost; (3) text boxes were pure white; (4) help list fragments had no lead-in; (5) "Left/Right/Wet/Dirty/Sleep" labels unclear.
Bugs not fixed: quick-log grid sits mid-screen, not the bottom 40%; "Medicine" tab label is tight at 390 px; dates show as 2026-12-03 06:00 (core formatter); core undo bar covers the lowest controls for 5 s; "Someone" shown when caregiver name empty; old build shows "Update ready" after each deploy (by design).
Not done: crying-peak (P1), temperature rule UI (WH-20), sleep/crying domain WH-09, ageBand WH-11, transfer UI, scenario/demo bar, axe scan, WebKit.
Checks: tsc ok, eslint ok, vitest apps/witching-hour 15 pass, check:copy ok, check:citations ok, WH 28 KB gzip. e2e file NOT executed: @playwright/test not installed until GQ-02 lands.
Risks: node_modules junction used in worktree; Bangla n/a.
Devlog: appended. Tools: playwright MCP (localhost only). No skills opened, no Mobbin/exa/context7.
