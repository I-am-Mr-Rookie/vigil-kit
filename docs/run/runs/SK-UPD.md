# SK-UPD false "Update ready" on first install: DONE
- Root cause: registerSw.ts read `sw.controller` at the worker's `installed` event. WebKit fires it after `clients.claim()` has set the controller, so a first install looked like an update and onReady never ran. The redraw then dropped the open sheet.
- Fix (skeleton/ui/registerSw.ts): `hadController` read before `register()`; new `watchUpdates` decides update vs first install from it. New `whenIdle(root, fn)` holds update and offline-ready redraws in mountApp while `.vk-sheet`, a `form` or the help panel is open, then runs once (MutationObserver). Rule added to skeleton/CONTRACT.md. No API or app change.
- Tests added (skeleton/test/registerSw.test.ts, happy-dom): first install with a late controller gives ready and no update; update with an old worker; whenIdle runs now / waits for the sheet to close. The late-controller case could not exist before (logic was inline); it encodes the WebKit order.
- Checks: typecheck, lint, npm test 190/190, check:skeleton, check:copy ok; npm run build ok.
- E2E Chromium: 55/55. WebKit: WH+DV p0 specs x2 = 44/44 (the 360x640 case that failed in RD-FG1 now passes). One earlier WebKit 360x640 run failed once at the 2-tap step, then passed 3 times; not reproduced.
- Update path: scripts/sw-update-local.mjs on both apps: UPDATED (button shows on reload, tap swaps cache, old cache deleted). Offline e2e specs pass.
- Skipped: live URLs (needs redeploy by Release lane); WebKit update-path run; sheet-open-during-update checked by unit test only, not a browser.
- Risk: whenIdle waits while any `form` is in the page; an app that keeps a form always mounted would never show the update.
- Follow-up: merged origin/main (devlog conflict, kept both). Added apps/witching-hour/e2e/update.spec.mjs: sheet open, new sw.js arrives, sheet stays and no Update button until Cancel. Fails (button shown at once) without whenIdle, passes with it.
