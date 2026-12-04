# Devpost: project story (DRAFT, not submitted)

Field: project description. Facts are checked against the repo on 2026-12-03. Re-check numbers at freeze.

## Short tagline

Offline night-watch apps for tired caregivers, built on one shared skeleton. A record, not a diagnosis.

## Inspiration

At 3 a.m., memory fails exactly when it matters. Among 696,937 children under 6 with out-of-hospital medication errors, double doses were the most common error, at 27% of episodes ([Pediatrics 2014](https://pubmed.ncbi.nlm.nih.gov/25332497/)). In Bangladesh in 2025, 81% of dengue patients who died were admitted only after 3 or more days of fever ([DGHS via The Daily Star](https://www.thedailystar.net/health/disease/news/late-admission-leading-cause-dengue-deaths-3992161)). The critical phase of dengue begins when the fever drops ([CDC](https://www.cdc.gov/dengue/hcp/clinical-signs/)). A fever that breaks can be the start of the watch, not the end.

## What it does

Vigil Kit is an open-source, offline foundation for night-watch apps. Two apps prove it.

- **Witching Hour** is a night log for a baby aged 0 to 3 months. One-tap logging, a ghost timer that grows more present as time since the last feed grows, a 7-day view, a hand-over for the other caregiver, and "Get help now" on every screen.
- **Dengue Vigil** is a home watch for a dengue patient, in Bangla and English (home page: https://dengue-vigil-production.up.railway.app/; demo: https://dengue-vigil-production.up.railway.app/demo/; English tool link: https://dengue-vigil-production.up.railway.app/watch/?lang=en; an EN | Bangla switch is on every screen). It has an illness-day strip, a 48-hour watch that opens when the caregiver records that the fever has come down, a warning-sign check, and "Go to hospital now" with a bilingual clinic card.

Both block a second dose that would come too soon, using the interval the caregiver copies from the prescription or label. The block has a logged override: the caregiver can choose "Log it anyway", must give a reason, and the dose shows as an override in the hand-over. Every alert opens a view with the verbatim quote and link from an official source.

Live: https://witching-hour-production-abcea114.up.railway.app and https://dengue-vigil-production.up.railway.app. No login. They work offline after the first visit.

## What it does not do

It does not diagnose, triage, score risk, suggest doses, or use AI at runtime. It has no accounts, no server-side data, and no trackers. If in doubt, seek care now.

## How we built it

One skeleton (`/skeleton`, `@vigil/core`) holds the event log, the cited rule engine, the Dose_Guard, hand-over, merge, storage, the service worker, and night UI parts. Each app supplies only event types, cited rules, copy, a theme, and screens. A check fails the build if app words or clinical numbers appear in the skeleton. See [README](../../README.md).

Safety is tested as properties over generated inputs with fast-check, at 1,000 cases each in the full suite. On commit 3fae357, 186 of 186 unit and property tests passed and 55 of 55 end-to-end tests passed, locally and on the live URLs ([`docs/run/runs/RD-FG1.md`](../run/runs/RD-FG1.md)).

## Challenges

- Quotes first. Rules whose quotes could not be verified on the official page stayed disabled. 49 of 49 quotes in the registry are verified now.
- Bangla text turned into "?" on a save path that was not UTF-8. Scripted tests passed. A human-style browser run found it ([`docs/run/reviews/QA-DV-G5.md`](../run/reviews/QA-DV-G5.md)).
- A property test found a real bin-edge bug in the 7-day view ([`docs/run/runs/WH-BINS.md`](../run/runs/WH-BINS.md)).

## Accomplishments

Two apps with different identities on one skeleton, both installable and offline. Network silence, offline loading, and an accessibility scan are tested in a real browser on every app. First-load JavaScript is 43.6 KB gzip (Witching Hour) and 46.0 KB gzip (Dengue Vigil).

## What we learned

TODO for Koushik: add a personal line. Evidence-backed points only: tests of the real browser caught what unit tests did not; one owner per path kept parallel lanes from colliding.

## What is next

TODO for Koushik. Known gaps from the README: Bangla review by a human, QR transfer, real-phone testing.

## Provenance

The idea, draft requirements, and draft steering were prepared outside Kiro, before the first commit. They are listed in [`docs/PROVENANCE.md`](../PROVENANCE.md). All code, tests, hooks, and docs were built in Kiro.
