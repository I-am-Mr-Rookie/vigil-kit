# Live URLs

Railway project `vigil-kit` (production). Redeployed 2026-12-03 10:25 (Asia/Dhaka) by RD-FG1 from main @ 3fae357. Smoke PASS on both; live e2e 55/55 pass.

A scheduled workflow (.github/workflows/live-smoke.yml) re-checks both every 6 hours.

| App | URL | Health |
|---|---|---|
| Witching Hour | https://witching-hour-production-abcea114.up.railway.app | /healthz |
| Dengue Vigil | https://dengue-vigil-production.up.railway.app | /healthz |

Redeploy and smoke: `node scripts/deploy.mjs` (smoke only: `node scripts/deploy.mjs --smoke-only`).
