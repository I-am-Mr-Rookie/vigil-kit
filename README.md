# Vigil Kit

[![CI](https://github.com/I-am-Mr-Rookie/vigil-kit/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/I-am-Mr-Rookie/vigil-kit/actions/workflows/ci.yml) [![Built with Kiro](https://img.shields.io/badge/built%20with-Kiro-7B3FE4)](https://kiro.dev) [![Kiroween 2026](https://img.shields.io/badge/Kiroween-2026-F26B1D)](https://kiroween.devpost.com/)

**An open-source, offline foundation for night-watch caregiving apps, shown by two apps built on it.** At 3 a.m. a tired caregiver runs on memory. Vigil Kit keeps a record, shows what is due, and blocks a second dose given too soon (the caregiver can still log it, with a reason). It is a record, not a diagnosis.

| App | Who it is for | Live (no login, works offline after the first visit) |
|---|---|---|
| **Witching Hour** | Parents of a baby aged 0 to 3 months, often two adults on night shifts | https://witching-hour.up.railway.app |
| **Dengue Vigil** | Families in Bangladesh watching a dengue patient at home. Bangla and English | https://dengue-vigil.up.railway.app/ (open the tool: [`/watch/`](https://dengue-vigil.up.railway.app/watch/), demo: [`/demo/`](https://dengue-vigil.up.railway.app/demo/); English: [`?lang=en`](https://dengue-vigil.up.railway.app/watch/?lang=en), Bangla: [`?lang=bn`](https://dengue-vigil.up.railway.app/watch/?lang=bn)) |

| Witching Hour | Dengue Vigil |
|---|---|
| ![Witching Hour Tonight: the ghost inside a 24-hour dial of feeds, diapers and sleep, time since the last feed, one-tap log buttons, Get help now](docs/demo/screens/live-wh-tab1-390x844.png) | ![Dengue Vigil Watch: illness day strip, the watch card, Log now, Go to hospital now in English and Bangla](docs/demo/screens/live-dv-en-tab1-390x844.png) |

Both screenshots were taken from the live apps on 2026-12-04 at 21:57 Dhaka by `tools/e2e/shots-live.mjs` (all of them are in `docs/demo/screens/live-*`). Witching Hour is in its demo night. Dengue Vigil shows its first-visit "Ready to use without internet" notice.

## Built with Kiro, by the numbers

| | |
|---|---|
| Commits on `main` made in Kiro | 251 of the 265 before the final pass, plus every commit of the final pass. Each carries `Co-authored-by: Kiro`. The other 14 are listed in [`docs/PROVENANCE.md`](docs/PROVENANCE.md): the input drafts and license (2), Claude (6, plus the 4 merges of those PRs) and Factory Droid (2) |
| Pull requests merged | 79 |
| Kiro Crew dispatches with a written report | 51 ([`docs/run/RUNS.md`](docs/run/RUNS.md), [`docs/run/runs/`](docs/run/runs/)) |
| Specs | 6 in [`.kiro/specs/`](.kiro/specs/), each with requirements, design, tasks and a Kiro review log |
| Steering files | 9 in [`.kiro/steering/`](.kiro/steering/) |
| Hooks | 6 in 3 files in [`.kiro/hooks/`](.kiro/hooks/) |
| Custom agents | 4 in [`.kiro/agents/`](.kiro/agents/): orchestrator, builder, designer, tester |
| Final pass | In Kiro IDE, 2026-12-04, [described below](#final-pass-in-kiro-ide-2026-12-04-dhaka) |

## Why this matters

- Among 696,937 children under 6 with out-of-hospital medication errors (2002 to 2012), double doses were the most common error, at 27% of episodes. [Pediatrics 2014](https://pubmed.ncbi.nlm.nih.gov/25332497/), quote Q-042 in [`docs/clinical/quotes.json`](docs/clinical/quotes.json)
- In Bangladesh in 2025, 81% of dengue patients who died were admitted only after 3 or more days of fever, and about 74% died within 48 hours of admission. [DGHS via The Daily Star, 22 September 2025](https://www.thedailystar.net/health/disease/news/late-admission-leading-cause-dengue-deaths-3992161)
- The critical phase of dengue begins when the fever drops and typically lasts 24 to 48 hours. [CDC clinical signs](https://www.cdc.gov/dengue/hcp/clinical-signs/), quote Q-001

These figures are context only. They are not shown as advice inside the apps.

## What it does

- Logs events in one or two taps, with no typing: feeds, diapers, sleep, crying, temperature, medicine doses, urine, vomiting, warning signs.
- Shows what is due and what is overdue, and why. Every alert opens a "Why am I seeing this?" view with the verbatim source quote and a link.
- Blocks a second dose that would come too soon (the Dose_Guard), with a logged override. The block shows the time the next dose is allowed. "Log it anyway" asks for a reason, records the dose as an override, and lists it in the hand-over. The interval and daily maximum are typed in by the caregiver from the prescription or label. There are no defaults.
- Dengue Vigil opens in Bangla or English. The first language is the `?lang=` link on `/watch/` or `/demo/`, then the saved choice, then the browser language. An EN | Bangla switch is at the top of every screen.
- Hands a night over to another caregiver as text or a file, and keeps every open alert in it.
- Moves a log between phones as a checksummed file. No server is involved.
- Witching Hour adds a ghost timer that grows more present as time since the last feed grows, a 7-day view of its own log, and "Get help now".
- Dengue Vigil adds an illness-day strip, a 48-hour watch that opens when the caregiver records that the fever has come down, a warning-sign check, and "Go to hospital now" with a bilingual clinic card.

## What it does not do

- It does not diagnose, triage, score risk, or predict.
- It does not suggest doses, intervals, or medicines. It has no drug list.
- It has no accounts, no server-side data, no analytics, no ads, and no AI at runtime.
- It is not a medical device and does not replace a clinician. If in doubt, seek care now.

## How it works

```
/skeleton                 @vigil/core: event log, cited rule engine, Dose_Guard, handoff,
                          merge and checksummed bundles, offline storage, PWA shell, night UI primitives
/apps/witching-hour       event types, cited rules, copy, theme, screens
/apps/dengue-vigil        event types, cited rules, copy (en, bn), theme, screens
```

### One core, two apps

```mermaid
flowchart TB
  subgraph core["/skeleton  (@vigil/core): 45 files, 4,180 lines"]
    direction LR
    A["src: 118 exports<br/>event log, rule engine,<br/>Dose_Guard, handoff, bundles"]
    B["ui: 41 exports<br/>night UI, shell, settings"]
    C["pwa: 3 exports<br/>service worker, update"]
    D["testing: 14 exports<br/>fake clock, demo session"]
  end
  core -->|"one AppConfig seam<br/>176 public exports, frozen in<br/>skeleton/api-surface.snap.txt"| WH
  core -->|"same seam"| DV
  WH["/apps/witching-hour<br/>27 files, 1,870 lines<br/>newborn events, cited rules,<br/>English copy, ember theme"]
  DV["/apps/dengue-vigil<br/>24 files, 2,187 lines<br/>dengue events, cited rules,<br/>English and Bangla copy, ink and bone theme"]
```

| | Skeleton | Witching Hour | Dengue Vigil |
|---|---|---|---|
| Source files, no tests | 45 | 27 | 24 |
| Source lines, no tests | 4,180 | 1,870 | 2,187 |
| Supplies | Mechanism | Event types, cited rules, copy, theme, screens | Event types, cited rules, copy (en, bn), theme, screens |
| Imports | No app code | `@vigil/core` only | `@vigil/core` only |

Counts were measured on `main` at 01427a8 (2026-12-03), before UI v2, and were not re-measured after it. Commit ids in this README and the run docs refer to the history kept on `backup/pre-kiro-rewrite-675ffa1`: `.ts`, `.tsx`, `.css`, `.mjs` files under `skeleton/`, `apps/witching-hour/src/`, `apps/dengue-vigil/src/`, excluding test, e2e, and script folders. Export counts are the entries in `skeleton/api-surface.snap.txt` (180 lines, 176 entries).

- Each app supplies only event types, cited rules, copy, and a theme. Apps use the skeleton through its public interface only ([`skeleton/CONTRACT.md`](skeleton/CONTRACT.md)). The skeleton never imports an app, and the apps never import each other.
- The log is event-sourced. Times are UTC epoch milliseconds. The core reads time only from an injectable clock, so the same inputs give the same outputs.
- A check fails the build if app words (feed, dengue, urine and so on) or clinical numbers appear in `/skeleton`: `npm run check:skeleton`.
- Storage is IndexedDB through a small hand-written wrapper. The service worker is hand-written with a build-time precache list.
- The only runtime dependency of the core is Preact. Fonts are self-hosted. See [`docs/THIRD-PARTY.md`](docs/THIRD-PARTY.md).

## Safety model

1. **A record, not a diagnosis.** The rules in [`.kiro/steering/clinical-safety.md`](.kiro/steering/clinical-safety.md) forbid diagnosis, reassurance, dose amounts, and unsourced numbers. `npm run check:copy` enforces the wording rules on the README, the Devpost text, the demo text, and app copy.
2. **Cited rules.** Every clinical number lives in data with a source id, locator, verbatim quote, derivation note, and access date ([`docs/clinical/quotes.json`](docs/clinical/quotes.json), audit in [`docs/clinical/QUOTE-AUDIT.md`](docs/clinical/QUOTE-AUDIT.md)). When a source gives a range, the rule fires at the bound that comes first. `npm run check:citations` fails if a rule cites a missing or unverified quote.
3. **Unverified means disabled.** A rule whose quote could not be checked against the live official page does not ship. `node docs/clinical/check-quotes.mjs` reports the registry state (49 of 49 quotes verified on 2026-12-03, per [`docs/run/RUN-STATE.md`](docs/run/RUN-STATE.md)).
4. **Dose_Guard: blocks, with a logged override.** The guard computes the next allowed dose time and blocks a dose before it. A tired caregiver can still choose "Log it anyway" and give a reason. That dose is stored as an override with the reason, raises an urgent alert, and appears in the hand-over, so the next caregiver sees it. The guard never silently allows an early dose. The next allowed time is never earlier than the caregiver's interval allows, for any order of logged, merged, or backdated doses. This is a property test over generated histories (`skeleton/test`), compared with a brute-force model.
5. **Property tests.** Each correctness property in the specs has a fast-check test. Fast mode runs 50 cases and full mode runs 1,000 (`npm run test:full`). Properties include: the rule engine matches a simple reference model, a handoff never drops an open alert, a tampered bundle changes nothing, and undone events never count.
6. **Escalation is always visible.** "Get help now" (Witching Hour) and "Go to hospital now" (Dengue Vigil) are on every screen. The emergency number 999 is shown only through a verified official source (Q-023). 16263 is shown as a health advice line.

## Sources

Official sources only: WHO, DGHS and IEDCR (Bangladesh), NHS, CDC. The registry with URLs, locators, and access dates is in [`docs/clinical/SOURCES.md`](docs/clinical/SOURCES.md). The quote audit is [`docs/clinical/QUOTE-AUDIT.md`](docs/clinical/QUOTE-AUDIT.md). Bangla strings that are not an official quote are labelled DRAFT in the app and listed in [`docs/clinical/BANGLA-DRAFT.md`](docs/clinical/BANGLA-DRAFT.md).

## How Kiro was used

The full map, with a link for every claim, is [`docs/kiro/evidence-map.md`](docs/kiro/evidence-map.md). Summary:

- **Specs.** Six specs in [`.kiro/specs/`](.kiro/specs/): vigil-skeleton, witching-hour, dengue-vigil, clinical-guardrails, release-and-demo, and ui-v2 (the redesign). Each has a Kiro review log, correctness properties mapped to requirement ids, and tasks tagged P0, P1, P2. The critic review of the specs is [`docs/run/reviews/G1-critic.md`](docs/run/reviews/G1-critic.md).
- **Steering.** Nine files in [`.kiro/steering/`](.kiro/steering/), always included. Clinical safety, design language, and the build system steered every lane.
- **Hooks.** Six hooks in three files in [`.kiro/hooks/`](.kiro/hooks/): the skeleton vocabulary check, the copy lint and the citation check on save, a typecheck gate and a copy gate for the builder agent, and a branch-and-changes report at session start. No hook has fired on a real problem so far.
- **Custom agents.** Four agents in [`.kiro/agents/`](.kiro/agents/) (orchestrator, builder, designer, tester) ran the UI v2 work. The checks they run are covered by tests ([`docs/run/runs/GQ-01.md`](docs/run/runs/GQ-01.md)).
- **Property tests with real catches.**
  - Witching Hour 7-day bins: fast-check found and shrank a counterexample (seed -1302283137). A crying start exactly at the window edge fell in no bin. The bug was real and was fixed in the app code ([`docs/run/runs/WH-BINS.md`](docs/run/runs/WH-BINS.md)).
  - A second failure (seed 1509973262) in the voided-events property was a bad test oracle, not an app bug. Ids were not order-preserving, and the core breaks time ties by id. The test was fixed and the property was not loosened ([`docs/run/runs/WH-VOID.md`](docs/run/runs/WH-VOID.md)). This is a test fix, not a product catch.
- **Human-style QA.** Scripted tests were green while a caregiver would have seen a row of question marks where four official Bangla warning signs belonged. QA found it, and the root cause was a non-UTF-8 save path ([`docs/run/reviews/QA-DV-G5.md`](docs/run/reviews/QA-DV-G5.md), [`docs/run/runs/CL-03.md`](docs/run/runs/CL-03.md)).
- **Crew.** The run was orchestrated in Kiro Crew with lanes (Core, Witching Hour, Dengue Vigil, Clinical sources, Guardrails and QA, Release, Spec steward, Critic). [`docs/run/RUNS.md`](docs/run/RUNS.md) lists 51 dispatches as of 2026-12-03 10:45, each with its report. Lanes ran in parallel in separate worktrees and merged one at a time.

What was prepared outside Kiro before the first commit (idea, draft requirements, draft steering) is listed in [`docs/PROVENANCE.md`](docs/PROVENANCE.md). No code was.

### Final pass in Kiro IDE (2026-12-04, Dhaka)

The last session on this repo ran in Kiro IDE, from 21:48 Dhaka, a few hours before the submission lock. Kiro acted as a neutral judge, scored the submission against a fixed rubric, and patched what fell short:

- Took fresh screenshots from the live apps. The README had still shown the Witching Hour home from before UI v2.
- Added the numbers above and brought the specs, hooks and agents counts up to date.
- Added a `Co-authored-by: Kiro` line to every commit made in Kiro, so GitHub shows Kiro as a contributor. Only commit messages changed. Every file tree, author and date is the same. The history before this change is kept on the branch [`backup/pre-kiro-rewrite-675ffa1`](https://github.com/I-am-Mr-Rookie/vigil-kit/tree/backup/pre-kiro-rewrite-675ffa1), so commit ids quoted in the run docs still resolve.

Scores, evidence and every change are in [`docs/run/stress-test/2026-12-04-kiro-ide.md`](docs/run/stress-test/2026-12-04-kiro-ide.md).

## Install, test, build

Needs Node 24.18.0 (`.nvmrc`) and npm 11. Run from the repo root.

```
npm ci                    # install (lockfile)
npm run typecheck         # tsc strict, whole repo
npm run lint              # eslint ban list
npm test                  # unit and property tests, fast mode (50 cases per property)
npm run test:full         # same, full mode (1,000 cases per property)
npm run build             # builds both apps to apps/*/dist
npm run check             # lint, skeleton, copy, citations, repo, secrets, size (build first)
npm run preview:wh        # serve Witching Hour on PORT (default 8080)
npm run preview:dv        # serve Dengue Vigil
```

End-to-end tests (Playwright, with axe-core) run with `npm run e2e` against a local build and `npm run e2e:live` against the live URLs. Deploy and live smoke: `node scripts/deploy.mjs` (smoke only: `node scripts/deploy.mjs --smoke-only`). These were run by the Release lane ([`docs/run/runs/RD-FG1.md`](docs/run/runs/RD-FG1.md)).

Latest full-gate numbers on commit 3fae357: 186 of 186 unit and property tests at 1,000 cases, 55 of 55 e2e tests locally and on the live URLs, first-load JavaScript 43.6 KB gzip (Witching Hour) and 46.0 KB gzip (Dengue Vigil), 5,000-event rule evaluation 7.2 ms median. Source: [`docs/run/runs/RD-FG1.md`](docs/run/runs/RD-FG1.md).

## Limitations

- All Bangla text that is not an official quote is a DRAFT translation. It has not had a human review yet.
- A rule stays disabled until its quote is verified. The registry and each app's rule data show which rules are on; this README does not list them.
- WebKit (iOS Safari) was checked with Playwright only, not on a real iPhone. A first-install "Update ready" bug found there was fixed in SK-UPD ([`docs/run/runs/SK-UPD.md`](docs/run/runs/SK-UPD.md)).
- Phone-to-phone transfer is by file. QR transfer is not built.
- The apps are tested on Chromium and WebKit in an automated browser, not on a range of real phones.

## Build your own vigil app

An app is a folder under `/apps` with event types, cited rules (each pointing at a verified quote), copy, a theme, and screens. Start from [`skeleton/CONTRACT.md`](skeleton/CONTRACT.md) and one of the two existing apps. Add each quote to `docs/clinical/quotes.json` first. The checks will refuse a rule without one.

## Built with

Kiro (Crew, Kiro IDE, specs, steering, hooks, custom agents), TypeScript 5, Vite 6, Preact 10, Vitest, fast-check, Playwright, axe-core, Railway. MCP servers used in the run, per [`docs/kiro/devlog.md`](docs/kiro/devlog.md): exa (official source pages), Playwright (local and live browser checks), Mobbin (design references, logged in [`docs/design/references.md`](docs/design/references.md)). Skills read as guidance, with no code copied: search-first, systematic-debugging, test-driven-development, ponytail, design-taste-frontend, frontend-design, accessibility, bengali-nlp. Design lanes ran on Claude Opus 5.5 at high effort, through Kiro Crew ([`docs/run/RUN-STATE.md`](docs/run/RUN-STATE.md)). The models used by the other lanes are not recorded in the repo.

## License

MIT. See [`LICENSE`](LICENSE).
