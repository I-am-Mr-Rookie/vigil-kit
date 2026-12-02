# WH-B: Witching Hour wiring
Status: PARTIAL (data/domain tasks done; screens built, e2e acceptance not run)
Ticked: WH-02, 03, 05, 06, 08 (feed, side, running; sleep/crying not done), 10.
Built, not ticked (no Playwright acceptance yet): WH-12/13/15/16/17/18/19. Own boot removed per conductor (SK-F owns boot); screens are plain components taking ScreenContext. Input style class wh-input needs a style from core or config (pending SK-F). screens/index.tsx: ghost, three timers, 6-button quick log, When chips (5/15/30 min), More sheet, Night list with undo, Medicine plan form (empty boxes, "From your prescription/label"), dose block (who, when, next allowed), typed-reason override, handoff text + copy.
Checks (worktree): typecheck ok, eslint ok, vitest apps/witching-hour 15 pass (fast mode), build ok, npm run check ok (WH 24.2 KB gzip). Manual Playwright MCP smoke on localhost build: first run, plan save, 2nd dose blocked with names/times, quick log + undo bar.
Tests added: P-WH-2 ghost, P-WH-3/4 feed vs reference, P-WH-6 handoff keeps alerts, loadRules ok, validate samples, fixture unverified quote fails build, planted import fails lint.
Skipped: sleep/crying domain (WH-09), ageBand/diaperCounts (WH-11), temp sheet usability (tenths stepper from 30.0), confirmHandoff (core stub), copy lint WH-27, scenario, e2e, a11y, full 1000-run mode not run, Bangla n/a.
Risks: quick-log grid is mid-screen, not bottom 40%; 'Baby' watch label hard-coded; plan name is typed free text by design; core buildHandoff/PlanForm/DoseSheet not on main so app has own versions to swap later.
Devlog: appended. Tools: playwright MCP (smoke), no skills opened, no Mobbin/exa/context7.

