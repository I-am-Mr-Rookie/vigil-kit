# Live URLs

Railway project `vigil-kit` (production). Redeployed 2026-12-04 20:35 (Asia/Dhaka) by C-03 (Claude, at Koushik's request) from main @ e5ed8ca. Smoke PASS on both; shared live e2e 33 pass, 5 skipped, 0 failed (full live suite on 56fc9dc: 168 pass).

A scheduled workflow (.github/workflows/live-smoke.yml) re-checks both every 6 hours.

| App | URL | Health |
|---|---|---|
| Witching Hour | https://witching-hour.up.railway.app | /healthz |
| Dengue Vigil | https://dengue-vigil.up.railway.app | /healthz |

Dengue Vigil routes (UI v2): `/` home page, `/watch/` the tool, `/demo/` the demo (Day 4, the fever breaks; in memory), `/hospital/` Go to hospital now. Old links `/?lang=en`, `/?lang=bn` and `/?demo` redirect to them.

Redeploy and smoke: `node scripts/deploy.mjs` (smoke only: `node scripts/deploy.mjs --smoke-only`).
