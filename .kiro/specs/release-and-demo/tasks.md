# Tasks: Release and demo

Lane: Release (owns Railway services, README, `docs/kiro/evidence-map.md`, `docs/demo/**`, `docs/devpost/**`, `/tools/release/**`). CI files are owned by Guardrails and QA; the Release lane asks them for CI changes. Each task is 30 to 60 minutes. Time starts: walking-skeleton deploy at G2; the rest from 2026-12-04 12:00 unless a task says it can start earlier.

Legend: **P0** required, **P1** wanted, **P2** if ahead. `Deps` are task ids. `Reqs` are requirement ids. `Props` are ids in `design.md`. Tick a box only when its check passes on `main`.

## P0

- [ ] **RD-01** Official rules reconciliation: with a working browser (Crew browser after install, or Koushik), read the three Devpost pages, fill the rows in `docs/run/OFFICIAL-SOURCES.md`, log each difference. If no browser is available, leave rows `unchecked` and keep the handoff review item. | P0 | Deps: none | Reqs: R10 | Props: none | Done when: all rows are `checked`, or the handoff lists the open item.
- [ ] **RD-02** Repo check script (public, MIT detected, `.kiro` tracked, layout, first-commit date). | P0 | Deps: none | Reqs: R1.1, R1.2, R1.6 | Props: P-RD-1 | Done when: passes on the real Repo and fails on stubbed bad inputs.
- [ ] **RD-03** Secret-scan script and CI step (every push; full history at Freeze and tag). | P0 | Deps: RD-02 | Reqs: R1.3 | Props: P-RD-3 | Done when: property test passes; a seeded fake token turns CI red; a clean run is green.
- [ ] **RD-04** Fresh-clone CI job and README status badge. | P0 | Deps: root toolchain (skeleton tasks) | Reqs: R1.4, R1.5 | Props: P-RD-2 | Done when: job is green on `main` and the badge shows.
- [ ] **RD-05** Railway static services: walking-skeleton deploy of each app shell, health route, cache headers, deploy script that runs live smoke after deploy. Record commands in `tech.md` after they ran. | P0 | Deps: app shells (G2), RD-06 | Reqs: R2.1, R2.2, R2.3, R2.4 | Props: P-RD-15 | Done when: both URLs load logged out and the health check passes.
- [ ] **RD-06** Live smoke test: health, empty-storage load, offline reload, network silence, P0 e2e against a URL list. | P0 | Deps: Guardrails e2e harness | Reqs: R2.2, R2.4 | Props: P-RD-15 | Done when: runs against a local build and a live URL.
- [ ] **RD-07** Page-level README skeleton with generated Sources and Limitations markers, and `readme-check`. | P0 | Deps: `clinical-guardrails` CG-17 | Reqs: R3.1 to R3.4 | Props: P-RD-4 | Done when: property test passes; the check runs in CI.
- [ ] **RD-08** Evidence map table, `evidence-check`, and screenshot capture of four Kiro artifacts (spec view, hook firing, property-test output, Crew lanes) into `docs/kiro/screens/`. Rows come only from real records. | P0 | Deps: first hook run (CG-12), first property tests | Reqs: R4 | Props: P-RD-5 | Done when: check passes with at least 5 rows and the four screenshots.
- [ ] **RD-09** Beat_Table data model, validator, and generated `beats.md`, both variants. | P0 | Deps: none | Reqs: R5.1, R5.2, R5.8, R7.4 | Props: P-RD-6, P-RD-9, P-RD-10 | Done when: properties pass at 1,000 cases.
- [ ] **RD-10** Narration takes, captions, edit notes, end card. Words only; Bangla captions carry English meaning. Passes Copy_Lint. | P0 | Deps: RD-09, app journeys known | Reqs: R5.2, R5.6, R5.7, R5.9 | Props: P-RD-6, P-RD-9 | Done when: validator passes (at most 300 words, 115 to 130 wpm, no digits).
- [ ] **RD-11** Deterministic demo links for every shot, from each app's Demo_Watch scenarios and Clock. | P0 | Deps: app demo mode (G4, G5) | Reqs: R5.4, R5.10 | Props: P-RD-7 | Done when: each link loads the same screen twice.
- [ ] **RD-12** Walkthrough runner: per-beat actions, pacing multiplier, 1920x1080 and phone frame, clean profile, screenshot and timing output only, personal-path assertions. | P0 | Deps: RD-11 | Reqs: R5.5 | Props: P-RD-8 | Done when: runs for all beats; output dir holds only images and JSON.
- [ ] **RD-13** Screenshot set of every P0 screen at 390x844 and 1280x800 in each theme, into `docs/demo/screens/`, and refresh script. | P0 | Deps: RD-12, P0 screens built | Reqs: R5.8 | Props: P-RD-8 | Done when: images exist for each screen and theme.
- [ ] **RD-14** Kiro deep dive kit: `kiro-deep-dive.md` with the four on-screen items, the scripted prompt, the expected hook message, and a rehearsal file with real output, labeled rehearsal. | P0 | Deps: `clinical-guardrails` CG-13 | Reqs: R5.3 | Props: none | Done when: the rehearsal shows the hook blocking in the sandbox.
- [ ] **RD-15** Devpost draft: one file per field, `devpost-check`, provenance statement, category line. Fill the form fields with the Devpost session if allowed by the autonomy steering; never press Submit. | P0 | Deps: RD-01, RD-07, RD-08, RD-16 | Reqs: R6 | Props: P-RD-11 | Done when: check passes and text is saved.
- [ ] **RD-16** Category gate script and decision entry; apply variants when the result is `costume-contest`. | P0 | Deps: RD-09, journeys file from live e2e | Reqs: R7 | Props: P-RD-12 | Done when: property test passes; the decision line is in `DECISIONS.md` at G6.
- [ ] **RD-17** Freeze check and tag script. | P0 | Deps: RD-02 | Reqs: R8.1, R8.2 | Props: P-RD-13 | Done when: property test passes; dry run lists no violations.
- [ ] **RD-18** Handoff generator and `handoff-check`; logged-out live check. | P0 | Deps: RD-05, RD-15, `clinical-guardrails` CG-18 | Reqs: R8.2 to R8.5 | Props: P-RD-14 | Done when: `HANDOFF.md` passes the check and links resolve.
- [ ] **RD-19** README final content: first screen (problem, audience, value, cited facts), architecture diagram, safety model, provenance, limitations, "Build your own vigil app", license. Facts only from verified sources. | P0 | Deps: RD-07, RD-08, G5 | Reqs: R3 | Props: P-RD-4 | Done when: `readme-check` passes and a reader test (a fresh agent states problem, audience, and value from the first screen) agrees.

## P1

- [ ] **RD-20** Scheduled live smoke workflow (every 6 hours, no commits), status visible on GitHub. | P1 | Deps: RD-06, RD-05 | Reqs: R2.6 | Props: P-RD-15 | Done when: a scheduled run is green.
- [ ] **RD-21** Landing page linking both apps and demo scenarios; own Railway service or a route; health check. | P1 | Deps: RD-05, RD-11 | Reqs: R2.5 | Props: P-RD-15 | Done when: the page loads logged out and every link resolves.

## P2

- [ ] **RD-22** Draft blog post and social post (`#KiroweenHackathon26` first), each marked "DRAFT, NOT PUBLISHED". | P2 | Deps: RD-08 | Reqs: R9 | Props: none | Done when: files exist and pass Copy_Lint.

## Order and critical path

RD-02, RD-03, RD-09 start first (no deps). RD-05 needs shells and RD-06; it is the G2 item. RD-14 needs the Guard_Hook. RD-11 to RD-13 follow app demo modes. RD-16 runs at G6 (2026-12-04 12:00). RD-17 to RD-19 close the run before G8 (20:00).

## Traceability

| Req | Tasks | Props |
|---|---|---|
| R1 | RD-02, RD-03, RD-04 | P-RD-1, 2, 3 |
| R2 | RD-05, RD-06, RD-20, RD-21 | P-RD-15 |
| R3 | RD-07, RD-19 | P-RD-4 |
| R4 | RD-08 | P-RD-5 |
| R5 | RD-09 to RD-14 | P-RD-6 to 10 |
| R6 | RD-15 | P-RD-11 |
| R7 | RD-09, RD-16 | P-RD-12 |
| R8 | RD-17, RD-18 | P-RD-13, 14 |
| R9 | RD-22 | none |
| R10 | RD-01 | none |
