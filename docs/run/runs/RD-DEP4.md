# RD-DEP4 PARTIAL (paused by conductor)
Redeploy of both apps from origin/main db5b057 (PNG icons, PwaOptions), 2026-12-03 ~13:10 Asia/Dhaka.
- Deploy: `node scripts/deploy.mjs` finished; built-in smoke PASS both. Bundles: WH index-Ba-tvcGW.js, DV index-DBSu_dD_.js.
- Headers (curl): both /healthz 200 no-store; / and /sw.js 200 no-cache.
- Manifest icons, both apps: icon.svg image/svg+xml, icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png all 200 image/png. index links apple-touch-icon.
- `npm run e2e:live`: 76 passed, 1 skipped, 0 failed (includes pwa.spec, lang, network silence, offline, axe). DV interactive 1131 ms, 49606 B gzip JS.
- CDP Page.getInstallabilityErrors on both live URLs (fresh context, bn-BD, after reload): [] for both. SW active, no "Update ready" text, DV `?lang=en` gives html lang=en.
- Plain curl (no cookies) fetches worked for all URLs above.
- Not done: devlog entry, PR, CI (run paused). Skipped test: WH update.spec (needs a second build).
