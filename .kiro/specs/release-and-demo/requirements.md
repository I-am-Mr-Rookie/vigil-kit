# Requirements Document

> **Status.** Refined by Kiro (spec steward, dispatch G1-CG) on 2026-12-03 from a draft written outside Kiro; see `docs/PROVENANCE.md`. Every change is in the "Kiro review log" at the end. These requirements say what must be true, not how to build it. `design.md` and `tasks.md` sit beside this file.

## Introduction

This spec ships Vigil Kit as a Kiroween 2026 entry in the Skeleton Crew category, with the Costume Contest as the fallback. It covers:

- the public repository and the live apps;
- documentation and Kiro evidence;
- a demo kit that lets recording agents capture and assemble the video later, with Koushik supplying only his voice;
- a filled, unsubmitted Devpost draft.

Koushik records the voiceover, has the video assembled, uploads it, and presses Submit; nothing else is left to him.

Official rules: https://kiroween.devpost.com/rules. If a requirement here conflicts with them, the rules win; log the difference. **The official pages could not be fetched (HTTP 403) when this spec was refined**, so the steering is the authority for now. Requirement 10 closes that gap.

Priorities: **P0** is required for submission; **P1** is strongly wanted; **P2** is only for when the run is ahead of schedule.

## Glossary

- **Repo**: the public GitHub repository `I-am-Mr-Rookie/vigil-kit`.
- **Live_Apps**: the deployed Witching Hour and Dengue Vigil.
- **Demo_Kit**: everything needed to record and assemble the demo video, in `docs/demo/`.
- **Beat**: one segment of the video with one narration take.
- **Beat_Table**: the list of Beats in `docs/demo/beats.json` (the source) and a generated `docs/demo/beats.md`.
- **Evidence_Map**: the curated, linked list of Kiro usage in `docs/kiro/evidence-map.md`.
- **Devpost_Draft**: the filled but unsubmitted Kiroween entry.
- **Category_Gate**: the decision at 2026-12-04 12:00 (Asia/Dhaka) between Skeleton Crew and Costume Contest.
- **P0_Journey**: a journey that an app spec tags P0 and lists in `docs/run/journeys.json` (the conductor creates it from the app specs at G2).
- **Demo_Watch**, **Clock**: as defined in the `vigil-skeleton` spec.
- **Go_Now**, **Clinic_Card**: as defined in the `dengue-vigil` spec.
- **Clean_Surface**: a capture surface with no taskbar, system clock, notifications, bookmarks, or personal file paths.
- **Freeze**: 2026-12-04 18:00 (Asia/Dhaka).

## Requirements

### Requirement 1: Repository

**Priority:** P0

**User Story:** As a judge, I want a public repository that builds from a fresh clone and shows how Kiro was used.

#### Acceptance Criteria

1. THE Repo SHALL be public, SHALL carry an MIT LICENSE that GitHub detects and shows in the About panel, and SHALL track `/.kiro` (specs, steering, hooks), verified by a script that calls the GitHub API and `git ls-files`.
2. THE Repo SHALL have the layout `/skeleton`, `/apps/witching-hour`, `/apps/dengue-vigil`.
3. THE Repo history SHALL contain no secrets. A secret scan SHALL run in CI on every push, and a full-history scan SHALL run at Freeze and before the tag.
4. WHEN cloned fresh, THE Repo SHALL install, test, and build with the documented commands. A CI job SHALL prove this from a clean checkout on every push to `main`.
5. THE Repo SHALL show CI status for `main` in the README.
6. THE first commit in the Repo SHALL be dated on or after 2026-10-30, so the work falls inside the submission period (see `docs/run/OFFICIAL-SOURCES.md`; unconfirmed against the full rules).

### Requirement 2: Live apps

**Priority:** P0 (criteria 1 to 4); P1 (criteria 5 and 6)

**User Story:** As a judge, I want to open each app from a link, with no login, on my phone or laptop.

#### Acceptance Criteria

1. THE Live_Apps SHALL run as two Railway services with public HTTPS URLs, each with a health check that returns success.
2. THE Live_Apps SHALL work in a clean, logged-out browser, and offline after the first load. Both SHALL be verified on the live URLs.
3. THE Live_Apps SHALL stay available until 2027-01-30 03:00 (Asia/Dhaka). The handoff SHALL record the Railway plan state and service settings that keep them up.
4. THE end-to-end journeys SHALL pass against the live URLs after every deploy, and the deploy SHALL be treated as failed if they do not.
5. THE Repo SHALL include a landing page linking both apps and their demo scenarios.
6. A scheduled CI job SHALL run the live smoke test (health, load, offline, network silence) at least every 6 hours until judging ends, and its status SHALL be visible on GitHub. It SHALL make no commits.

### Requirement 3: README

**Priority:** P0

**User Story:** As a judge with five minutes, I want to grasp the problem, the audience, and the value in 30 seconds, and then verify the claims.

#### Acceptance Criteria

1. THE README SHALL open with: what Vigil Kit is, who it serves, why it matters (two or three cited facts), live links, demo links, and one screenshot of each app. These SHALL fit in the first 40 lines.
2. THE README SHALL include:
   - how the skeleton powers both apps, with an architecture diagram;
   - the safety model;
   - the Evidence_Map;
   - provenance (what was prepared outside Kiro, linking `docs/PROVENANCE.md`);
   - Sources, generated from the Source_Registry (`clinical-guardrails` Requirement 10);
   - limitations, including disabled rules and Bangla strings in draft;
   - "Build your own vigil app";
   - the license.
3. Every claim in the README SHALL be checkable through a link, a test, or a file. A checker SHALL confirm each link target exists (a file path in the Repo, or an external URL that returns success). Unverified claims SHALL be removed.
4. THE README, Devpost text, UI text, and Demo_Kit narration SHALL be plain and specific, and SHALL use no em dashes, no hype words from the product steering, and no medical claims. The `clinical-guardrails` Copy_Lint SHALL enforce this.

### Requirement 4: Kiro write-up

**Priority:** P0

**User Story:** As a judge scoring Technological Implementation, I want concrete, linked proof of how Kiro shaped the build.

#### Acceptance Criteria

1. THE Evidence_Map SHALL contain at least five entries in the form feature -> task -> output -> why -> link. Between them they SHALL cover:
   - spec-driven development (requirements refinement and correctness properties);
   - steering;
   - hooks;
   - property-based testing;
   - the Crew orchestration.
2. THE Evidence_Map SHALL use only records from the run: devlogs, review logs, hook logs, dispatch reports, test output, and commits. Every entry SHALL link to a file or commit that exists. It SHALL label any demonstration or test as such.
3. IF no real hook catch or property counterexample occurred, THEN the Evidence_Map SHALL say so, and show only the labeled test or demonstration. It SHALL NOT invent one.
4. THE Evidence_Map SHALL include screenshots from `docs/kiro/screens/` for at least: a spec view, a hook firing, property-test output, and the Crew lanes.

### Requirement 5: Demo kit

**Priority:** P0

**User Story:** As Koushik, I want to record only my voice, one short take per beat, while recording agents capture and assemble the video from a kit, so that a judge-ready video exists without me at the screen.

#### Acceptance Criteria

1. THE Demo_Kit SHALL include a script for a video of at most 2:40 (160 seconds), so that the final cut stays under 3:00. Section windows SHALL be:
   - **0:00 to 0:15:** an app already running on screen, with one line on who it serves and the problem.
   - **0:15 to 1:35:** the P0 journeys of both apps, live. These include the double dose being blocked, the fever breaking and the watch beginning, and Go_Now with the Clinic_Card.
   - **1:35 to 2:20:** a Kiro deep dive of 45 seconds.
   - **2:20 to 2:40:** impact, the skeleton's reuse, and links.
   The deep dive MAY run up to 60 seconds only if the journeys window shrinks by the same amount. The total SHALL stay at or under 160 seconds.
2. THE script SHALL be a Beat_Table (number, beat, start, end, what is on screen), plus one narration take per Beat for Koushik with a target length for each take. The narration SHALL:
   - be in the first person, in short plain sentences;
   - be paced calmly, at 115 to 130 words per minute;
   - total at most 300 words, so that it fits in 160 seconds even at 115 words per minute;
   - contain no digits and no numeral words that state a clinical value; exact numbers go in captions, so that a retake is never needed when a value changes.
3. THE Kiro deep dive SHALL show, in Kiro:
   - a refined EARS requirement with its review-log entry;
   - a design correctness property and its passing property test;
   - the Guard_Hook blocking an uncited threshold change live, in the sandbox fixture, in response to a scripted prompt;
   - the Crew run record (lanes, gates, dispatches).

   The scripted prompt and the expected hook message SHALL be in the Demo_Kit (`docs/demo/kiro-deep-dive.md`), and SHALL be rehearsed once with the output saved and labeled as a rehearsal.
4. THE Demo_Kit SHALL provide a deterministic link for every app shot, using Demo_Watch scenarios and an injected Clock. Opening the same link twice SHALL give the same screen.
5. THE Demo_Kit SHALL include an automated walkthrough that performs each Beat's on-screen actions separately and with adjustable pacing, so that footage can be fitted to the recorded voice. The walkthrough SHALL:
   - run at fixed sizes: a 1920x1080 desktop composition and a phone frame;
   - run on a Clean_Surface;
   - itself save only screenshots and a timing log. It SHALL NOT record or publish video. Capturing video is a later step by the recording agents with Koushik.
6. THE Demo_Kit SHALL include:
   - per-Beat captions: the narration text, at most two lines on screen;
   - edit notes: zoom-ins, speed-up tags, and a lower-third label naming each Kiro feature the first time it appears;
   - an end card with the live URLs, the Repo, and "Built with Kiro, December 2026".
7. WHERE Bangla appears on screen, THE captions SHALL give its English meaning.
8. THE Demo_Kit SHALL include current screenshots of every Beat and of every P0 screen of both apps (390x844 and 1280x800, in each theme, in `docs/demo/screens/`), and a machine-readable copy of the Beat_Table.
9. THE video plan SHALL have spoken narration throughout. A silent or music-only cut is not acceptable.
10. THE Demo_Kit SHALL show only data that is labeled "Demo", and SHALL contain no real person's health data.

### Requirement 6: Devpost draft

**Priority:** P0

**User Story:** As Koushik, I want the entry filled in, so that I only add the video link and press Submit.

#### Acceptance Criteria

1. THE Devpost_Draft SHALL fill every available field:
   - project name and tagline;
   - the story: inspiration, what it does, how it was built with Kiro, challenges, accomplishments, what was learned, what is next;
   - built-with;
   - the Repo and Live_Apps links;
   - category;
   - testing instructions, with demo links and no login.
   The field list is the one on the Devpost form, which has not been checked against the official pages (see Requirement 10).
2. THE exact text entered SHALL be saved in `docs/devpost/`, one file per field, and SHALL pass the Copy_Lint and the link check.
3. THE Devpost_Draft SHALL leave the video URL and the final Submit to Koushik, and SHALL NOT apply for any bonus prize.
4. THE text SHALL state what was prepared outside Kiro, consistent with `docs/PROVENANCE.md`.

### Requirement 7: Category gate

**Priority:** P0

**User Story:** As Koushik, I want the category chosen on evidence, at a fixed time, so that the entry is never judged on a half-finished app.

#### Acceptance Criteria

1. WHEN the Category_Gate time arrives, THE conductor SHALL choose Skeleton Crew if both apps pass all their P0_Journeys on the live URLs, and Costume Contest with Witching Hour otherwise. The choice SHALL be computed by a script from the saved gate result, so that it is not a judgment call.
2. WHEN the Costume Contest is chosen, THE README, Devpost_Draft, and Demo_Kit SHALL present Witching Hour as the entry, with the skeleton as its foundation.
3. THE decision and its evidence SHALL be logged in `docs/run/DECISIONS.md`.
4. THE Demo_Kit SHALL keep a Beat_Table variant for each outcome, so that the switch needs no new writing.

### Requirement 8: Freeze and handoff

**Priority:** P0

**User Story:** As Koushik, returning to a finished build, I want one page that tells me exactly what is left and by when.

#### Acceptance Criteria

1. WHEN Freeze arrives, THE team SHALL change only P0 fixes, docs, and evidence. A script SHALL list every commit after Freeze and flag one whose message prefix is not `fix(p0)`, `docs`, or `evidence`.
2. WHEN the release is ready, THE conductor SHALL tag `v1.0.0-kiroween` and write `docs/run/HANDOFF.md` with:
   - links: the Repo, the tag, the Live_Apps, and the demo links;
   - the latest full-gate result;
   - Reviews for Koushik;
   - the Bangla strings still in draft;
   - his manual steps, with deadlines:
     1. Record the voiceover, one take per Beat.
     2. Have the recording agents capture and assemble the video from the Demo_Kit.
     3. Upload the video to YouTube as public.
     4. Paste the URL into Devpost.
     5. Press Submit before 2026-12-05 04:00 (Devpost locks 2026-12-04 14:00 PST).
     6. Confirm that the entry shows as submitted.
3. THE handoff SHALL note the optional items that need his decision: Best Student Project details, Bonus Blog, and Social Blitz.
4. THE handoff SHALL be checked by a script for the presence of every item above, and for working links.
5. THE live URLs SHALL be checked from a logged-out browser session before the tag.

### Requirement 9: Optional drafts

**Priority:** P2

**User Story:** As Koushik, I may want to enter the bonus prizes after submitting, with drafts ready.

#### Acceptance Criteria

1. THE Repo SHALL include, in `docs/devpost/`, an unpublished draft blog post about building Vigil Kit with Kiro, and an unpublished social post that begins with `#KiroweenHackathon26`. Neither SHALL be posted, and each SHALL carry the line "DRAFT, NOT PUBLISHED" at the top.

### Requirement 10: Official rules reconciliation

**Priority:** P0

**User Story:** As Koushik, I want the entry checked against the real Kiroween rules, so that no assumption sinks it.

#### Acceptance Criteria

1. BEFORE G8, SOMEONE with a working browser (Koushik, or an agent after the Crew browser is installed) SHALL read the official rules, checklist, and stand-out pages, and record in `docs/run/OFFICIAL-SOURCES.md` what each says about video length and host, repo and license rules, `.kiro` visibility, the write-up fields, category rules, and judging criteria.
2. EACH difference between those pages and this spec or the steering SHALL be logged in `docs/run/DECISIONS.md` and in this spec's review log, and the spec SHALL be changed through change control.
3. UNTIL that check is done, THE handoff SHALL list it as an open review for Koushik.

## Kiro review log

`date time (Asia/Dhaka) | requirement ids | change | why | impact on design or tasks`

2026-12-03 04:10 | all | Added a status banner and a note that the steering is the authority until the official pages are read. | The pages returned 403 during G0. | Requirement 10 and task RD-01.
2026-12-03 04:10 | Glossary | Added Beat_Table, P0_Journey, Clean_Surface, Freeze. Pointed Demo_Watch, Clock, Go_Now, Clinic_Card to their defining specs. | The draft used these terms without definitions, so they were not testable. | Schemas in `design.md`.
2026-12-03 04:10 | 1.1 | Named the verification route (GitHub API, `git ls-files`). | "Verified" had no method. | P-RD-1; task RD-02.
2026-12-03 04:10 | 1.3 | Secret scan now runs in CI on every push, with full-history scans at Freeze and before the tag. | The draft scanned only from G7, so a leak early in the run would sit in public history for a day. Autonomy steering lists an exposed secret as an emergency. | P-RD-3; task RD-03.
2026-12-03 04:10 | 1.4, 1.5 | Fresh-clone proof is a CI job, and the README shows its status. | "Installs and builds" needed a test. | Task RD-04.
2026-12-03 04:10 | 1.6 (new) | First commit must be on or after 2026-10-30. | Search snippets of the official page say projects started before the submission period are not eligible. Not confirmed from the full rules. | Task RD-02. First commit is 2026-12-03, so it passes.
2026-12-03 04:10 | 2.1, 2.3, 2.4 | Added a health check, plan-state note, and "deploy fails if live e2e fails". | The tech steering requires a health check and uptime to 2027-01-30. | Tasks RD-05, RD-06.
2026-12-03 04:10 | 2.6 (new, P1) | Added a scheduled live smoke job, with no commits. | The services must stay up for seven weeks after the freeze, and the no-commit rule after the hard stop forbids manual fixes through `main`. A scheduled job shows an outage without a commit. | Task RD-20.
2026-12-03 04:10 | 3.1, 3.3, 3.4 | "First screen" is now 40 lines. Links must resolve. Copy_Lint covers narration and Devpost. | The draft's checks were subjective. | P-RD-4; tasks RD-07, RD-19.
2026-12-03 04:10 | 4.1 to 4.4 | Replaced a garbled arrow with "->". Every entry must link to something that exists. If no real catch happened, say so. Added required screenshots. | Kiro-evidence steering forbids invented evidence, and the draft allowed an empty hooks entry to look like a catch. | P-RD-5; task RD-08.
2026-12-03 04:10 | 5.1 | Gave the section windows as seconds and resolved a conflict: the draft's 45 to 60 second deep dive did not fit the 1:35 to 2:20 window (45 seconds). It may now stretch to 60 seconds if the journeys window shrinks. | Windows and lengths must add up to 160 seconds. | P-RD-6; task RD-09.
2026-12-03 04:10 | 5.2 | Narration cap changed from about 320 to 300 words. Added: no digits in narration. | 320 words at 115 words per minute takes 167 seconds, which is over the 160-second cap. 300 words takes 157 seconds. | P-RD-6; task RD-10.
2026-12-03 04:10 | 5.3 | Live hook demo uses a sandbox fixture, not real clinical data, and must be rehearsed. | A live demo must be repeatable and must not touch shipped data. | Links to `clinical-guardrails` Requirement 4.6; task RD-14.
2026-12-03 04:10 | 5.5 | Clarified that the walkthrough saves screenshots and a timing log only; video capture is a later step. | The draft said the kit lets agents capture video, but the autonomy steering forbids producing or publishing video. | P-RD-8; tasks RD-12, RD-13.
2026-12-03 04:10 | 5.8, 5.10 | Fixed screenshot sizes from the design-language steering. Added "Demo-labeled data only". | Steering names 390x844 and 1280x800. | Task RD-13.
2026-12-03 04:10 | 6.1, 6.2, 6.4 | Devpost text is saved one file per field and linted. It states provenance. | Field list is unverified, so each field must be easy to move. | P-RD-11; task RD-15.
2026-12-03 04:10 | 7.1, 7.4 | Category choice is computed by a script from the gate result. Added a Beat_Table variant per outcome. | A rule that depends on judgment can be argued at 12:00; a fallback with no prepared script costs hours. | P-RD-12; tasks RD-09, RD-16.
2026-12-03 04:10 | 8.1, 8.4, 8.5 | Added a post-Freeze commit check, a handoff completeness check, and a logged-out live check. Added the Devpost lock time in PST. | "Only P0 fixes" needs a way to detect other changes. | P-RD-13, P-RD-14; tasks RD-17, RD-18.
2026-12-03 04:10 | 9.1 | Drafts must carry a "not published" line. | The autonomy steering forbids posting. | Task RD-22.
2026-12-03 04:10 | 10 (new, P0) | Added official-rules reconciliation. | The rules could not be fetched. The draft told us the rules win, but nothing made anyone read them. | Task RD-01; handoff item.
2026-12-03 04:10 | open | Every figure and fact in README text is out of scope here; the README may cite only items that pass the clinical-safety source rules. | Product steering. | RD-19.
