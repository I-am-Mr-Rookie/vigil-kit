# RD-B: DONE (RD-06, RD-20)

- Redeployed both apps from clean worktree of main @ efeb31e (`node scripts/deploy.mjs`). Smoke PASS x2.
- Live checks: /healthz 200 (no-store), index.html and sw.js `no-cache`, hashed assets `max-age=31536000, immutable`. Live bundles `index-Cp1LmR4k.js` (WH) and `index-CD3F5Wzv.js` (DV) equal the local build of main, so the new shell is live.
- `npm run e2e:live` (fresh Chromium profile per test): 32 passed, 0 failed, 52 s. WH 16, DV 16: journeys, network silence, offline reload, axe (0 serious/critical), mobile profile.
- Mobile profile (1.6 Mbps, 150 ms RTT, 4x CPU): WH interactive 889 ms, JS 33,671 B gzip; DV interactive 968 ms, JS 37,461 B gzip.
- Added `.github/workflows/live-smoke.yml`: cron `17 */6 * * *` plus manual run; smoke-only deploy check, then network and offline specs live. Read-only, 10 min cap. Local run of the same two specs: 4 passed (11 s). The cron itself runs only once on main.
- Updated `docs/demo/LIVE-URLS.md` (time, sha); devlog appended.
- App bugs found: none.
- Not checked: CI on the PR, first scheduled run on GitHub. Risk: `deploy.mjs` exits 1 under PowerShell only because Node prints a DEP0190 warning to stderr; smoke itself passed.
