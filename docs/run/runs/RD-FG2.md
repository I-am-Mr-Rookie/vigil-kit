# RD-FG2 full gate on main b9ecb73 (after DV-POL3), redeploy, live checks: DONE (2 findings)
| Step | Result |
|---|---|
| npm ci / typecheck / lint / build | ok; 26 s / 7 s / 6 s / 4 s |
| npm run check (incl. check:qmarks, size) | ok, 11 s. JS gzip WH 43.7 KB, DV 48.4 KB (cap 200) |
| test:full FC_RUNS=1000 | 197/198 pass, 64 s. 1 fail = local CRLF only (see F1); the file passes 26/26 once regenerated; CI is Linux |
| e2e Chromium (both apps, journeys, offline, network silence, axe) | 71/71 pass, 99 s |
| e2e WebKit (E2E_BROWSER=webkit) | 69/71 pass, 180 s. 2 fail = perf.spec (needs CDP, Chromium only, by design). Fresh-install "Update ready" bug from RD-FG1 did not recur |
| Budgets | JS gzip e2e: WH 44,750 B, DV 49,606 B. Fonts (precached): WH 89,780 B (Fraunces 62,432 + Jakarta 27,348); DV 190,380 B (Anek Bangla 155,676 + Hanken 34,704) |
| Interactive (1.6 Mbps/150 ms/4x CPU) | local WH 1,096 ms, DV 952 ms; live WH 1,064 ms, DV 1,081 ms (cap 3,000) |
| 5,000-event eval (evaluate+handoff, median) | 18.9 ms (cap 100) |
| Deploy scripts/deploy.mjs | exit 0, smoke PASS both |
| e2e:live | 70 pass, 1 skip (WH update.spec needs 2 builds), 0 fail, 152 s |
| Headers (plain GET) | /healthz 200 no-store; / sw.js manifest 200 no-cache; hashed JS max-age=31536000 immutable; both apps |
| DV language (fresh contexts) | en-US: lang=en; bn-BD: lang=bn; bn-BD + ?lang=en: en; en-US + ?lang=bn: bn. Raw HTML is always lang=en (client sets it) |
| First install, no false "Update ready" | WH and DV: SW active, controller set, no update button (Chromium) |
| Manifest | name, short_name, start_url ./, scope ./, display standalone, theme/bg colors present, both |
| Screenshots | 50 live-*.png refreshed in docs/demo/screens (WH 390x844, 1280x800; DV bn and en) |
URLs: https://witching-hour-production-abcea114.up.railway.app , https://dengue-vigil-production.up.railway.app
F1 (env, no code change): Windows core.autocrlf=true checks out citations.ts as CRLF; scripts/gen-citations.mjs --check wants LF, so the CL-04 test fails locally. Content identical after regeneration. Fix if wanted: add `*.ts text eol=lf` (or that file) to .gitattributes (repo root, Release/Conductor).
F2 (apps lane): manifest icons list only icon.svg (sizes any). No 192/512 PNG icons and no apple-touch-icon. Chrome accepts SVG for install; iOS Home Screen and some Android launchers need PNG. Not fixed here (app paths).
Skipped: WebKit live run; live in-tab update (needs two builds).
