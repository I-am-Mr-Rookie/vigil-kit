# SK-H: DONE (F3, no reload on first service-worker install)
Root cause: sw.js calls `clients.claim()` on activate. On a fresh profile that fires `controllerchange` with no earlier controller. registerSw reloaded on every first `controllerchange`, so the page reloaded a few seconds after load. Taps and typed input were lost.
Fix: `skeleton/ui/registerSw.ts` now has exported `reloadOnUpdate(sw, reload)`. It records whether a controller existed at registration. First claim is ignored; later change (an update after skip-waiting) reloads once.
Unchanged: update-ready notice (`onWaiting`, `onReady`), sw.js, precache.
Offline check (read, not browser-run): sw.js precaches the build list on install, serves cache-first, falls back to index.html on navigation. Server: sw.js and html `no-cache`, /assets immutable. First-visit offline still holds.
Tests: new `skeleton/test/registerSw.test.ts` (fake serviceWorker: first install no reload; update reloads once). Passed. typecheck and check:skeleton ok.
Skipped: real-browser repro (memory tight); full suite run in CI.
Risk: if a page loads with no controller and an old worker later takes over, it is treated as first claim (one missed reload, harmless).
Devlog: appended.
