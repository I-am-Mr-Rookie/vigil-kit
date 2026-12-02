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
| Property tests | Every correctness property in the specs has a property-based test: ≥1,000 generated cases each in the full suite, fewer in on-save mode. Shrunk counterexamples are reported. |
| Reference model | Rule-engine results match a deliberately simple reference model on generated inputs. |
| End to end | Every P0 journey of both apps runs in a real browser engine, against local builds and the live URLs, including offline mode. |
| Network silence | End-to-end tests assert zero third-party requests, and no requests after load except the app's own assets. |
| Accessibility | An automated scan finds zero serious or critical violations on P0 screens; WCAG 2.2 AA text contrast in every theme. |
| Performance | Per app: ≤200 KB compressed JavaScript on first load; interactive in under 3 s on a throttled mid-range mobile profile. Rule evaluation over 5,000 events takes under 100 ms. |
| Reproducibility | Fresh clone → one documented install command → test → build. Runtime version and lockfile pinned. CI runs on every push to GitHub with visible status. |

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

## Commands (recorded by Kiro)

Once they exist, record the exact install, test (fast and full), build, preview, end-to-end, and deploy commands here. Every command listed must have been run successfully.
