# Live URLs

Railway project `vigil-kit` (production). Redeployed 2026-12-04 19:25 (Asia/Dhaka) by C-02 (Claude, at Koushik's request) from main @ 56fc9dc. Smoke PASS on both; live e2e 168 pass, 6 skipped, 0 failed.

A scheduled workflow (.github/workflows/live-smoke.yml) re-checks both every 6 hours.

| App | URL | Health |
|---|---|---|
| Witching Hour | https://witching-hour.up.railway.app | /healthz |
| Dengue Vigil | https://dengue-vigil.up.railway.app | /healthz |

Dengue Vigil routes (UI v2): `/` home page, `/watch/` the tool, `/demo/` the demo (Day 4, the fever breaks; in memory), `/hospital/` Go to hospital now. Old links `/?lang=en`, `/?lang=bn` and `/?demo` redirect to them.

Redeploy and smoke: `node scripts/deploy.mjs` (smoke only: `node scripts/deploy.mjs --smoke-only`).
