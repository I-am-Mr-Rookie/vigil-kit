# RD-DEP3 DONE
Redeploy of both apps from origin/main 07c4c72 (includes DV-LANG English mode), 2026-12-03 ~11:45 Asia/Dhaka.
- Deploy: `node scripts/deploy.mjs` exit 0; built-in smoke PASS both. DV bundle now index-ZK6Ujj0h.js (WH unchanged, index-Ba-tvcGW.js).
- Headers (curl, no cookies): both apps /healthz 200 no-store; / and /sw.js 200 no-cache; DV /assets/index-ZK6Ujj0h.js 200 max-age=31536000 immutable.
- `npm run e2e:live`: 61 passed, 1 skipped, 0 failed (both apps, includes lang.spec, network silence, offline, axe). Skipped: WH update.spec (needs a second build, passes in CI). DV perf: interactive 1146 ms, 48305 B gzip JS.
- Fresh logged-out Chromium contexts at the DV root: Accept-Language/locale en-US shows English (html lang=en); bn-BD shows Bangla (lang=bn); `/?lang=en` with bn-BD forces English.
- Old client update: served the previous build (index-BO7eoaPn.js) from a local copy of 2fc426b through route interception on the live origin, then removed the interception and reloaded. The page moved to the new bundle (index-ZK6Ujj0h.js) at the first reload and stayed on it at the second. Limit: simulated, not a real old install.
- Screenshots (live, English): docs/demo/screens/live-dv-en-390x844.png, live-dv-en-1280x800.png (first run), and live-dv-en-390x844-home.png, live-dv-en-1280x800-home.png (after Start).
- Memory was tight: one browser at a time; the full live suite ran before the memory warning, later checks were targeted.
- Risks: none found. Repo changes: this report, devlog entry, 4 screenshots.
