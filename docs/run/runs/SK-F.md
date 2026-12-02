# SK-F DONE (Core: mountApp)
- Status: DONE (PR on branch sk-f)
- Changed: skeleton/ui/{mountApp.tsx,App.tsx,context.ts,AppShell.tsx,registerSw.ts,index.ts}, core catalog keys, CONTRACT.md, api snapshot.
- Added test: skeleton/test/mount.test.ts (first run, help button on every tab, lang persistence, delete all).
- Checks: tsc ok, lint ok, check:skeleton ok, check:copy ok, mount tests 4/4 (see PR for full suite and CI).
- Not done: handoff/transfer views (SK-E slots), demo bar, Why for dose-guard overrides, e2e in a real browser.
- Risk: id counter restarts per page load (clock keeps ids unique); Bangla keys are drafts.
- Apps: use useVigil() or the ScreenContext; no app change needed unless duplicating boot.
