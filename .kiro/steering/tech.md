---
inclusion: always
---

# Technology constraints (what, not how)

Kiro chooses the frameworks, libraries, and internal design, and records each decision under **Decisions** below. The constraints in this file are fixed.

## Platform

- Each app is a web app that installs to the home screen and works fully offline after its first visit. Targets: Android Chrome, iOS Safari, and desktop browsers (for judges).
- No server holds user data. Hosting serves the apps' own static assets only.
- No runtime calls to AI/LLM or other third-party services. No analytics, trackers, ads, accounts, CDNs, or remote fonts at runtime.
- The core is deterministic: same inputs, same outputs. Time comes only from an injectable clock.
- Code is statically type-checked with strict settings, with no unchecked escape hatches in `/skeleton`.

## Quality bars

| Area | Bar |
|---|---|
| Property tests | Every correctness property in the specs has a property-based test: â‰¥1,000 generated cases each in the full suite, fewer in on-save mode. Shrunk counterexamples are reported. |
| Reference model | Rule-engine results match a deliberately simple reference model on generated inputs. |
| End to end | Every P0 journey of both apps runs in a real browser engine, against local builds and the live URLs, including offline mode. |
| Network silence | End-to-end tests assert zero third-party requests, and no requests after load except the app's own assets. |
| Accessibility | An automated scan finds zero serious or critical violations on P0 screens; WCAG 2.2 AA text contrast in every theme. |
| Performance | Per app: â‰¤200 KB compressed JavaScript on first load; interactive in under 3 s on a throttled mid-range mobile profile. Rule evaluation over 5,000 events takes under 100 ms. |
| Reproducibility | Fresh clone â†’ one documented install command â†’ test â†’ build. Runtime version and lockfile pinned. CI runs on every push to GitHub with visible status. |

## Hosting

Railway, on Koushik's Pro account, through the Railway CLI on this machine:

- One public HTTPS service per app, plus an optional landing page.
- Static serving only, with cache headers that let offline updates work.
- A health check on each service.
- The services stay live through 2027-01-30 03:00 Asia/Dhaka (end of judging).

## Dependencies

- Use only OSI-licensed, maintained dependencies, and keep them minimal. Record each runtime dependency and its license in `docs/THIRD-PARTY.md`.
- No code from other hackathon entries or from pre-existing private projects.

## Decisions (recorded by Kiro)

Add one line per decision: `YYYY-MM-DD HH:MM (Asia/Dhaka) | decision | alternatives considered | reason`.

2026-12-03 04:20 (Asia/Dhaka) | TypeScript 5 strict (no any/ts-ignore), npm workspaces, Node pinned in .nvmrc | JS with JSDoc, pnpm | Strict types required; npm needs no extra install step
2026-12-03 04:20 (Asia/Dhaka) | Vite 6 build | webpack, esbuild only | Small, standard, tree-shakes for the 200 KB cap
2026-12-03 04:20 (Asia/Dhaka) | Preact 10 for UI (only runtime dependency) | React, Svelte, vanilla | About 4 KB gz; familiar TSX; keeps budget for apps
2026-12-03 04:20 (Asia/Dhaka) | Vitest + fast-check for unit and property tests | jsverify, Jest | Shrinking, seeds, Vite-native
2026-12-03 04:20 (Asia/Dhaka) | Playwright (Chromium and WebKit) + axe-core for e2e, offline, network silence, a11y | Cypress | Offline and request logging built in; WebKit approximates iOS Safari
2026-12-03 04:20 (Asia/Dhaka) | Hand-rolled service worker with build-time precache manifest | vite-plugin-pwa/Workbox | Fewer dependencies, auditable, deterministic
2026-12-03 04:20 (Asia/Dhaka) | Hand-rolled IndexedDB wrapper; SHA-256 via WebCrypto | idb, Dexie, crypto libraries | No runtime dependency; atomic transactions are enough
2026-12-03 04:20 (Asia/Dhaka) | Event-sourced log; times as UTC epoch ms integers; core owns dose, ack, void, handoff event types | mutable records, app-owned dose type | Immutability, mergeable by id, guard cannot be bypassed
2026-12-03 04:20 (Asia/Dhaka) | Skeleton vocabulary and number check in tools/checks via TypeScript compiler API | grep, regex | Token-aware (feed vs feedback), lists live outside /skeleton
2026-12-03 04:20 (Asia/Dhaka) | QR transfer libraries deferred to task SK-72 (P1); file transfer is P0 | choose now | Keeps first-load JS small; decision recorded then

## Commands (recorded by Kiro)

Once they exist, record the exact install, test (fast and full), build, preview, end-to-end, and deploy commands here. Every command listed must have been run successfully.

Run from the repo root (Node 24.18.0 from `.nvmrc`, npm 11). Each was run successfully on 2026-12-03 (SK-A). Not yet run: end-to-end and deploy commands (Guardrails and Release lanes add them).

```
npm ci                    # install (lockfile)
npm run typecheck         # tsc strict, whole repo
npm run lint              # eslint ban list
npm test                  # unit + property tests, fast mode (FC_RUNS=50)
npm run test:full         # same, full mode (FC_RUNS=1000)
npm run build             # builds both apps to apps/*/dist
npm run check             # lint + skeleton + copy + citations + repo + secrets + size (run `npm run build` first; size reads dist)
npm run check:skeleton    # vocabulary, clinical-number and import check on /skeleton
npm run check:copy        # copy lint (em dash, reassurance, dose, U+FFFD)
npm run check:citations   # quote registry and rule citation check
npm run check:repo        # MIT, .kiro tracked, layout
npm run check:secrets     # secret scan (add -- --history for full history)
npm run preview:wh        # serve apps/witching-hour/dist on PORT (default 8080); /healthz
npm run preview:dv        # serve apps/dengue-vigil/dist
```
2026-12-03 04:10 (Asia/Dhaka) | Railway: one service per app, deployed by 'railway up' of a temp staging dir (dist + tools/serve/server.mjs + railway.json with healthcheck /healthz); script scripts/deploy.mjs | Dockerfile, repo-root nixpacks build, GitHub-connected deploy | Smallest upload, no source files at app roots, deterministic, matches local-CLI-only rule
