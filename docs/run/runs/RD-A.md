# RD-A: DONE (RD-05 walking-skeleton deploy)

- Railway project `vigil-kit` (id 1a26de4a-9de5-4990-960a-afd9965c9261), services `witching-hour` and `dengue-vigil`, public HTTPS domains.
- URLs: see `docs/demo/LIVE-URLS.md`. Both load; /healthz 200.
- `scripts/deploy.mjs`: builds, stages dist + `tools/serve/server.mjs` + railway.json (healthcheck, start command) in a temp dir, `railway up` per service, then live smoke.
- Smoke checks: health 200, index loads, no third-party host in index, sw.js no-cache, /assets immutable. Result: PASS x2.
- No app/skeleton edits, no root Dockerfile/railway.json (staging dir only, nixpacks). No billing prompts.
- Decision logged in tech.md; devlog appended.
- Skipped: e2e on live URL (Guardrails lane), custom domains, CI deploy.
- Risks: staged package.json uses node >=22 (Railway picks 22); repo pins 24. Upload-based deploys: no auto-deploy from GitHub.
