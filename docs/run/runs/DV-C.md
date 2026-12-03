# DV-C: Dengue Vigil runs in a real browser - PARTIAL

Branch `dv-c`. Real app checked via build + tools/serve + Playwright MCP, 390x844, Bangla, day and night. Not ticked: DV tasks (needs e2e harness and UI tests).

Bugs found and fixed: (1) urgent alerts shown 3 times (screens plus shell stack): removed per-screen AlertStack. (2) two undo bars: removed per-screen. (3) two fever-break buttons and two h1: Home no longer has one; Watch uses h2 and shows the button only after setup. (4) fever start always "now": setup now asks Today .. 6 days ago (backdated illness_start), so the day tile is right. (5) no day/night switch: Home button + saved or device choice (src/themeSwitch.ts). (6) favicon 404. (7) Bangla font stack lists local Bangla system fonts; nothing shipped, no new license.
Screens: docs/demo/screens/dv-01..08 (first run, home, watch, alert, clinic card, help; Bangla; day and night mixed).
Journeys: apps/dengue-vigil/e2e/journeys.spec.ts.txt (8 tests, page.clock for 24 h; rename when GQ-02 lands). Not run.
Checks: tsc ok, eslint ok, vitest dengue-vigil 24/24, build ok. Not run: full npm run check, CI.
Core issues (not mine): undo countdown shows Latin "8 সেকেন্ড বাকি" in Bangla digits mode; Go-to-hospital panel cannot link to the clinic card or list reasons (HelpConfig has text items only); no core theme switch.
Skipped: multi-patient, handoff/transfer screens (not mounted by core), English screenshots, sign-check interval not restored after reload, urine/vomit alert screenshots, offline run.
