# Design: Release and demo

Spec steward, dispatch G1-CG, 2026-12-03. Requirements: `requirements.md` (ids `R<n>.<m>`). Release lane owns the paths below. Checks live in `/tools/release/` (assumed; same open path question as `/tools/guardrails/`) and reuse `guardrails` for lint and gates.

## 1. Overview

Everything the judge or Koushik touches is data plus small scripts, so each claim is checkable.

```
README.md                         generated sections between markers (Sources, Limitations)
docs/kiro/evidence-map.md         curated; checked by script
docs/demo/beats.json              source of truth for the Beat_Table
docs/demo/beats.md                generated from beats.json
docs/demo/beats.costume.json      variant for the Costume Contest outcome
docs/demo/narration/<beat>.md     one take per beat (Koushik reads)
docs/demo/captions.json           per-beat captions (en, plus meaning for bn)
docs/demo/edit-notes.md           zooms, speed-ups, lower thirds, end card
docs/demo/links.json              deterministic demo links per beat
docs/demo/kiro-deep-dive.md       scripted prompt, expected hook message, rehearsal output
docs/demo/screens/                screenshots (390x844, 1280x800, each theme)
docs/devpost/<field>.md           one file per Devpost field
docs/run/journeys.json            P0_Journey ids and per-app status, from live e2e
docs/run/gate-results/            Release_Gate outputs (clinical-guardrails R9)
docs/run/HANDOFF.md               generated skeleton plus conductor text
```

## 2. Data schemas

```ts
// beats.json
type Beats = { variant: "skeleton-crew" | "costume-contest"; totalSeconds: number; beats: Beat[] };
type Beat = {
  n: number; id: string; title: string;
  start: number; end: number;                    // seconds from 0
  section: "hook" | "journeys" | "kiro" | "close";
  onScreen: string;                              // what is shown
  app?: "witching-hour" | "dengue-vigil" | "kiro";
  demoLink?: string;                             // key into links.json
  narration: { text: string; words: number; targetSeconds: number };
  caption: { lines: [string] | [string, string]; bnMeaning?: string };
  lowerThird?: string;                           // Kiro feature named first time only
};

// links.json
type DemoLinks = { links: { key: string; app: string; url: string; scenario: string; clockMs: number }[] };

// journeys.json (produced by live e2e)
type Journeys = { commit: string; time: string; apps: { app: string; journeys: { id: string; priority: "P0"|"P1"; livePass: boolean }[] }[] };

// evidence-map.md entries are parsed from a table: feature | task | output | why | link | kind
// kind: "real" | "test" | "demonstration"
```

Timing rules the validator applies: windows hook 0-15, journeys 15-95, kiro 95-140, close 140-160 (seconds); the kiro window may grow to 60 s only if journeys shrinks by the same amount; beats do not overlap and run in order; `end <= 160`. Narration `words` equals counted words; `sum(words) <= 300`; `words / targetSeconds * 60` between 115 and 130 for each take; narration contains no digit; caption has at most two lines; a Bangla on-screen string needs `bnMeaning`.

## 3. Components

- **Repo and CI checks (R1, R2).** `release repo-check` calls `gh api repos/...` (visibility, license spdx `MIT`), `git ls-files .kiro`, layout, first-commit date. CI jobs: `fresh-clone` (clean checkout, documented install, test, build), `secret-scan` (own regex script over the tree on every push, and over `git log -p` at Freeze and tag; shortcut: a regex scan finds common token shapes only, upgrade to gitleaks if allowed as a dev tool), `live-smoke` (scheduled every 6 hours and after deploy: health, load, offline reload, network silence, P0 e2e on live URLs).
- **Deploy (R2).** Railway CLI deploys `main` only. Each app and the landing page is one static service with a health route and cache headers that make the service worker update (HTML and service worker: no-cache; hashed assets: long cache). The deploy script runs live smoke after deploy and exits non-zero on failure. Commands are recorded in `tech.md` only after they ran.
- **README (R3).** Hand-written sections plus generated ones (`guardrails readme-sync`). `release readme-check` verifies: first-40-lines contains required items, required headings, each relative link exists, each external link returns success (cached, rate-limited), no em dash, Copy_Lint passes.
- **Evidence map (R4).** `release evidence-check` parses the table: at least 5 rows; categories spec, steering, hooks, property tests, Crew each have at least one row; each link resolves to a file or a commit in this repo; `kind` present; `real` rows must link to a hook-log line, a counterexample record, or a run report; four screenshot paths exist.
- **Demo kit (R5).** `release beats-check` validates `beats.json`, generates `beats.md`, and fails if the committed `.md` differs. The walkthrough is a Playwright script (dev dependency, OSI license, logged in `THIRD-PARTY.md`): for each beat it loads the deterministic link in a fixed viewport (1920x1080 desktop frame, 390x844 phone frame), performs the actions with a pacing multiplier, waits, and saves a screenshot and a timing line to `docs/demo/screens/` and `docs/demo/timing.json`. It runs on a clean browser profile, kiosk style (no chrome, no bookmarks); it asserts that the DOM text and the screenshot file names contain no `C:\Users`, no personal name, and the demo label is visible. It writes no video.
- **Kiro deep dive (R5.3).** `docs/demo/kiro-deep-dive.md` lists the four on-screen items with exact paths, plus the scripted prompt and the expected hook message from `clinical-guardrails` design section 4.1. A rehearsal file `docs/demo/rehearsal-<date>.md` holds the real output, labeled "rehearsal (test)".
- **Devpost (R6).** Field files, each checked by `release devpost-check`: non-empty, Copy_Lint clean, no `youtube` URL slot filled, no bonus-prize text, links resolve, provenance statement present, category matches `DECISIONS.md`.
- **Category gate (R7).** `release category` reads `docs/run/journeys.json`; output `skeleton-crew` iff both apps have every P0 journey `livePass: true`, else `costume-contest`. It prints a DECISIONS-ready line. When the result is `costume-contest`, README, Devpost, and beats switch to the `costume` variants.
- **Freeze and handoff (R8).** `release freeze-check` lists commits after 2026-12-04 18:00 +06:00 whose subject prefix is not `fix(p0)`, `docs`, `evidence`. `release handoff` creates the skeleton of `HANDOFF.md` with links, the latest gate result, the draft-Bangla list (from `docs/clinical/translations.json`), the six manual steps, optional items, and open Reviews copied from `RUN-STATE.md`; `release handoff-check` verifies each item and link. `release live-check` repeats the smoke test with a fresh browser context (no storage, no cookies), the logged-out proxy.
- **Official rules (R10).** A table in `docs/run/OFFICIAL-SOURCES.md`, one row per topic, status `unchecked` or `checked`; `release rules-check` reports unchecked rows, and the handoff lists them.

## 4. Correctness properties

Properties are tested over generated inputs where the input space is data (Beat_Tables, evidence rows, commit lists, journey results). Repo and deploy facts are example-based checks run against the real Repo and live URLs. Full suite: at least 1,000 cases each for the generated ones.

| Id | Property | Reqs | Proven by |
|---|---|---|---|
| P-RD-1 | The repo check passes iff visibility is public, license is MIT, `.kiro` has tracked files, the three layout folders exist, and the first commit date is on or after 2026-10-30. | R1.1, R1.2, R1.6 | example tests with stubbed API output; run against the real Repo in CI |
| P-RD-2 | A clean checkout installs, tests, and builds with the documented commands. | R1.4, R1.5 | CI job `fresh-clone`; status badge |
| P-RD-3 | The secret scan flags every generated token-shaped string inserted into any file or history entry, and flags none of the clean files. | R1.3 | `secrets.prop.test.ts` |
| P-RD-4 | README check passes iff required items are in the first 40 lines, all required headings exist, all link targets resolve, and the Copy_Lint is clean. Inserting an em dash, a dead link, or a missing heading fails it. | R3 | `readme.prop.test.ts` |
| P-RD-5 | Evidence check passes iff there are at least 5 rows, every category is covered, every link resolves, and every row has a `kind`. A `real` row without a log link fails. | R4 | `evidence.prop.test.ts` |
| P-RD-6 | A Beat_Table is valid iff windows are in order, no beats overlap, total is at most 160 s, narration totals at most 300 words, every take is 115 to 130 words per minute, and no narration contains a digit. | R5.1, R5.2 | `beats.prop.test.ts` with a plain reference validator |
| P-RD-7 | For each demo link, two loads with the same Clock produce identical DOM text. | R5.4 | `links.determinism.test.ts` in a real browser |
| P-RD-8 | The walkthrough output directory holds only image and JSON files, and none contains a personal path string. | R5.5, R5.10 | `walkthrough.test.ts` |
| P-RD-9 | A caption has at most two lines; a Bangla on-screen string always has an English meaning. | R5.6, R5.7 | covered by P-RD-6 generators |
| P-RD-10 | `beats.md` equals the output generated from `beats.json`; both variants validate. | R5.8, R7.4 | `beats.generate.test.ts` |
| P-RD-11 | Devpost check passes iff every field file is non-empty and clean, with no video URL and no bonus-prize text. | R6 | `devpost.prop.test.ts` |
| P-RD-12 | `category(journeys)` is `skeleton-crew` iff every P0 journey of both apps has `livePass` true, and is `costume-contest` otherwise (including missing journeys). | R7.1 | `category.prop.test.ts` against a one-line reference |
| P-RD-13 | Freeze check flags exactly the commits after Freeze whose prefix is outside the allowed set. | R8.1 | `freeze.prop.test.ts` |
| P-RD-14 | Handoff check fails whenever any required item (links, gate result, Reviews, draft list, six steps with deadlines, optional items) is absent or any link is dead. | R8.2 to R8.5 | `handoff.prop.test.ts` |
| P-RD-15 | Each Live_App passes on the live URL: health, load with empty storage, reload offline, zero third-party requests, and no requests after load beyond its own assets. | R2.1, R2.2, R2.4, R2.6 | `live-smoke` e2e on real browser; scheduled |

## 5. Failure handling

- A failing live smoke after deploy: the deploy script exits non-zero and the conductor rolls back through Railway to the previous deployment; the failure is logged in `DECISIONS.md`.
- Link checks need the network; if the network is unavailable, the check exits 2 ("could not run") and the gate fails, never passes silently.
- Walkthrough drift (a selector changes): the run fails per beat with a screenshot of the state, so the fix is local.
- Costume Contest outcome: switch variants; no new writing.

## 6. Evidence handling

Each completed task gets a devlog line. The evidence map is built only from `docs/kiro/devlog.md`, review logs, `docs/kiro/hook-log.jsonl`, run records, test output, and commits. Demonstrations and rehearsals are labeled.

## 7. Open points

1. Official rules are unchecked (R10). Video host, length, and Devpost field list may differ.
2. `/tools/release/` and `/tools/guardrails/` paths need a conductor decision.
3. Railway plan limits and sleep settings for static services need checking when the first service is created.
4. Narration word counts assume English; the Bangla caption meaning is never spoken.
