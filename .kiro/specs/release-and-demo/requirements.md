# Requirements Document

> **Draft input.** Written outside Kiro on 2026-12-03 (Asia/Dhaka) as a starting point; see `docs/PROVENANCE.md`. Kiro: analyze these requirements for ambiguity, conflicts, gaps, and testability, then refine them, logging each meaningful change in the "Kiro review log" at the end. After that, generate `design.md` (with correctness properties) and `tasks.md`. These requirements say what must be true, not how to build it.

## Introduction

This spec ships Vigil Kit as a Kiroween 2026 entry in the Skeleton Crew category, with the Costume Contest as the fallback. It covers:

- the public repository and the live apps;
- documentation and Kiro evidence;
- a demo kit that lets recording agents capture and assemble the video later, with Koushik supplying only his voice;
- a filled, unsubmitted Devpost draft.

Koushik records the voiceover, has the video assembled, uploads it, and presses Submit; nothing else is left to him.

Official rules: https://kiroween.devpost.com/rules. If a requirement here conflicts with them, the rules win; log the difference.

Priorities: **P0** is required for submission; **P1** is strongly wanted; **P2** is only for when the run is ahead of schedule.

## Glossary

- **Repo**: the public GitHub repository `I-am-Mr-Rookie/vigil-kit`.
- **Live_Apps**: the deployed Witching Hour and Dengue Vigil.
- **Demo_Kit**: everything needed to record and assemble the demo video, in `docs/demo/`.
- **Beat**: one segment of the video with one narration take.
- **Evidence_Map**: the curated, linked list of Kiro usage in `docs/kiro/evidence-map.md`.
- **Devpost_Draft**: the filled but unsubmitted Kiroween entry.
- **Category_Gate**: the decision at 2026-12-04 12:00 (Asia/Dhaka) between Skeleton Crew and Costume Contest.

## Requirements

### Requirement 1: Repository

**Priority:** P0

**User Story:** As a judge, I want a public repository that builds from a fresh clone and shows how Kiro was used.

#### Acceptance Criteria

1. THE Repo SHALL be public, SHALL carry an MIT LICENSE that GitHub detects and shows in the About panel, and SHALL track `/.kiro` (specs, steering, hooks).
2. THE Repo SHALL have the layout `/skeleton`, `/apps/witching-hour`, `/apps/dengue-vigil`.
3. THE Repo history SHALL contain no secrets, verified by a secret scan before every push to `main` from G7 on.
4. WHEN cloned fresh, THE Repo SHALL install, test, and build with the documented commands.
5. THE Repo SHALL show CI status for `main`.

### Requirement 2: Live apps

**Priority:** P0 (criteria 1 to 4); P1 (criterion 5)

**User Story:** As a judge, I want to open each app from a link, with no login, on my phone or laptop.

#### Acceptance Criteria

1. THE Live_Apps SHALL run as two Railway services with public HTTPS URLs.
2. THE Live_Apps SHALL work in a clean, logged-out browser, and offline after the first load. Both SHALL be verified on the live URLs.
3. THE Live_Apps SHALL stay available until 2027-01-30 03:00 (Asia/Dhaka).
4. THE end-to-end journeys SHALL pass against the live URLs after every deploy.
5. THE Repo SHALL include a landing page linking both apps and their demo scenarios.

### Requirement 3: README

**Priority:** P0

**User Story:** As a judge with five minutes, I want to grasp the problem, the audience, and the value in 30 seconds, and then verify the claims.

#### Acceptance Criteria

1. THE README SHALL open with: what Vigil Kit is, who it serves, why it matters (two or three cited facts), live links, demo links, and one screenshot of each app.
2. THE README SHALL include:
   - how the skeleton powers both apps, with an architecture diagram;
   - the safety model;
   - the Evidence_Map;
   - provenance;
   - Sources, generated from the Source_Registry;
   - limitations;
   - "Build your own vigil app";
   - the license.
3. Every claim in the README SHALL be checkable through a link, a test, or a file. Unverified claims SHALL be removed.
4. THE README, Devpost text, and UI text SHALL be plain and specific, and SHALL use no em dashes.

### Requirement 4: Kiro write-up

**Priority:** P0

**User Story:** As a judge scoring Technological Implementation, I want concrete, linked proof of how Kiro shaped the build.

#### Acceptance Criteria

1. THE Evidence_Map SHALL contain at least five entries in the form feature → task → output → why → link. Between them they SHALL cover:
   - spec-driven development (requirements refinement and correctness properties);
   - steering;
   - hooks (real catches);
   - property-based testing (a genuine counterexample, if one occurred);
   - the Crew orchestration.
2. THE Evidence_Map SHALL use only records from the run: devlogs, review logs, hook logs, dispatch reports, test output, and commits. It SHALL label any demonstration as a demonstration.

### Requirement 5: Demo kit

**Priority:** P0

**User Story:** As Koushik, I want to record only my voice, one short take per beat, while recording agents capture and assemble the video from a kit, so that a judge-ready video exists without me at the screen.

#### Acceptance Criteria

1. THE Demo_Kit SHALL include a script for a video of at most 2:40, so that the final cut stays under 3:00. The script SHALL run in this order:
   - **0:00 to 0:15:** an app already running on screen, with one line on who it serves and the problem.
   - **0:15 to about 1:35:** the P0 journeys of both apps, live. These include the double dose being blocked, the fever breaking and the watch beginning, and Go_Now with the Clinic_Card.
   - **About 1:35 to 2:20:** a Kiro deep dive of 45 to 60 seconds.
   - **About 2:20 to 2:40:** impact, the skeleton's reuse, and links.
2. THE script SHALL be a Beat table (number, beat, time, what is on screen), plus one narration take per Beat for Koushik with a target length for each take. The narration SHALL:
   - be in the first person, in short plain sentences;
   - be paced calmly, at about 115 to 130 words per minute, with at most about 320 words in total;
   - leave exact numbers to captions rather than speaking them, so that a retake is never needed when a value changes.
3. THE Kiro deep dive SHALL show, in Kiro:
   - a refined EARS requirement with its review-log entry;
   - a design correctness property and its passing property test;
   - the Guard_Hook blocking an uncited threshold change live, in response to a scripted prompt;
   - the Crew run record (lanes, gates, dispatches).

   The scripted prompt and the expected hook message SHALL be in the Demo_Kit, verified to work.
4. THE Demo_Kit SHALL provide a deterministic link for every app shot, using Demo_Watch scenarios and an injected Clock, as defined in the `vigil-skeleton` spec.
5. THE Demo_Kit SHALL include an automated walkthrough that performs each Beat's on-screen actions separately and with adjustable pacing, so that footage can be fitted to the recorded voice. The walkthrough SHALL:
   - run at fixed sizes: a 1920×1080 desktop composition and a phone frame;
   - run on a clean capture surface, with no taskbar, system clock, notifications, bookmarks, or personal file paths;
   - NOT record or publish video itself.
6. THE Demo_Kit SHALL include:
   - per-Beat captions: the narration text, at most two lines on screen;
   - edit notes: zoom-ins, speed-up tags, and a lower-third label naming each Kiro feature the first time it appears;
   - an end card with the live URLs, the Repo, and "Built with Kiro, December 2026".
7. WHERE Bangla appears on screen, THE captions SHALL give its English meaning.
8. THE Demo_Kit SHALL include current screenshots of every Beat and of every P0 screen of both apps, and a machine-readable copy of the Beat table.
9. THE video plan SHALL have spoken narration throughout. A silent or music-only cut is not acceptable.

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
2. THE exact text entered SHALL be saved in `docs/devpost/`.
3. THE Devpost_Draft SHALL leave the video URL and the final Submit to Koushik, and SHALL NOT apply for any bonus prize.

### Requirement 7: Category gate

**Priority:** P0

**User Story:** As Koushik, I want the category chosen on evidence, at a fixed time, so that the entry is never judged on a half-finished app.

#### Acceptance Criteria

1. WHEN the Category_Gate time arrives, THE conductor SHALL choose Skeleton Crew if both apps pass their P0 end-to-end journeys on the live URLs, and Costume Contest with Witching Hour otherwise.
2. WHEN the Costume Contest is chosen, THE README, Devpost_Draft, and Demo_Kit SHALL present Witching Hour as the entry, with the skeleton as its foundation.
3. THE decision and its evidence SHALL be logged in `docs/run/DECISIONS.md`.

### Requirement 8: Freeze and handoff

**Priority:** P0

**User Story:** As Koushik, returning to a finished build, I want one page that tells me exactly what is left and by when.

#### Acceptance Criteria

1. WHEN the freeze time (2026-12-04 18:00) arrives, THE team SHALL change only P0 fixes, docs, and evidence.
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
     5. Press Submit before 2026-12-05 04:00.
     6. Confirm that the entry shows as submitted.
3. THE handoff SHALL note the optional items that need his decision: Best Student Project details, Bonus Blog, and Social Blitz.

### Requirement 9: Optional drafts

**Priority:** P2

**User Story:** As Koushik, I may want to enter the bonus prizes after submitting, with drafts ready.

#### Acceptance Criteria

1. THE Repo SHALL include, in `docs/devpost/`, an unpublished draft blog post about building Vigil Kit with Kiro, and an unpublished social post that begins with `#KiroweenHackathon26`. Neither SHALL be posted.

## Kiro review log

Kiro appends one row per meaningful refinement: `date time (Asia/Dhaka) | requirement ids | change | why | impact on design or tasks`.
