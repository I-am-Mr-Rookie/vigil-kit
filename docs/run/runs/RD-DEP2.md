# RD-DEP2 DONE
Redeploy of both apps from origin/main 3afd99a (includes SK-UPD), 2026-12-03 ~11:10 Asia/Dhaka.
- Deploy: `node scripts/deploy.mjs` exit 0; built image digest sha256:030306c0... (last service); built-in smoke PASS both.
- Live: WH https://witching-hour-production-abcea114.up.railway.app (bundle index-Ba-tvcGW.js); DV https://dengue-vigil-production.up.railway.app (bundle index-BO7eoaPn.js).
- Headers (curl, no cookies = logged-out): /healthz 200 no-store; / 200 no-cache; /sw.js 200 no-cache; /assets/*.js 200 max-age=31536000 immutable. Both apps.
- Live e2e `npm run e2e:live`: 55 passed, 1 skipped, 0 failed (network silence, offline, axe, journeys, perf). Perf DV: interactive 1242 ms, 47263 B gzip JS.
- Fresh-context first install (Chromium, new context, 6 s wait): SW active, no "Update ready" text on either app.
- Skipped: WH update.spec.mjs "an update waits for the open sheet to close" (skips on live; needs a second build). It passed in its own PR (#52 CI).
- Risks: none found. No repo change besides this report and devlog.
