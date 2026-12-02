# Tasks: Clinical guardrails

Lane: Guardrails and QA (owns `.kiro/hooks/**`, `/tools/guardrails/**`, CI). The clinical lane owns `docs/clinical/**` data. Each task is 30 to 60 minutes. Tick a box only when its check passes on `main`. Time-box: if a task fails twice, apply the retry rule in the build-system steering.

Legend: **P0** required, **P1** wanted, **P2** if ahead. `Deps` are task ids. `Reqs` are requirement ids in `requirements.md`. `Props` are ids in `design.md`.

External dependency: root toolchain (workspace, TypeScript strict, test runner, CI skeleton). It comes from the `vigil-skeleton` tasks. Until it exists, CG-02 may create a minimal one inside `/tools/guardrails/`.

## P0

- [ ] **CG-01** Schemas and types for registry, citation, rule envelope, verification record, translation entry, wordlists (JSON Schema + TS types). Match the `vigil-skeleton` Citation type. | P0 | Deps: none | Reqs: R1, R2, R3, R11 | Props: P-CG-1, P-CG-2 | Done when: schema tests pass on a good and a bad sample of each.
- [ ] **CG-02** Package scaffold `/tools/guardrails/`: strict TS, CLI entry (`guardrails <cmd>`), shared `Finding` report, exit codes 0/1/2, `normalize()`. | P0 | Deps: CG-01 | Reqs: R13.2 | Props: P-CG-3, P-CG-12 | Done when: `guardrails --help` runs; `normalize` idempotence test passes.
- [ ] **CG-03** Registry check and generated `docs/clinical/SOURCES.md`; hierarchy enforcement; seed an empty `sources.json` and `audit.json` with the schema (the clinical lane fills them). | P0 | Deps: CG-02 | Reqs: R1 | Props: P-CG-1 | Done when: P-CG-1 property test passes at 1,000 cases.
- [ ] **CG-04** Quote verification check (substring after normalization, hash, same source, stale handling). | P0 | Deps: CG-03 | Reqs: R2.1, R2.2, R2.4, R2.5 | Props: P-CG-3 | Done when: P-CG-3 passes; a hand-made altered quote fails with its rule id.
- [ ] **CG-05** Citation_Check for rules: complete fields, verified source, numeric traceability, range declaration, no defaults for caregiver-entered parameters. Include a separate list-based reference model. | P0 | Deps: CG-04 | Reqs: R2.6, R3.1, R3.3, R3.4 | Props: P-CG-2 | Done when: P-CG-2 passes against the reference model; each failure prints file and rule id.
- [ ] **CG-06** UI-code clinical-number scan with `numeric-allowlist.json`. | P0 | Deps: CG-05 | Reqs: R3.2 | Props: P-CG-2 | Done when: fixtures with a stray number in UI code fail; an allowlisted layout number passes.
- [ ] **CG-07** Disabled_Rule support: schema, loader contract, generated Limitations list. | P0 | Deps: CG-05 | Reqs: R2.3, R10.2 | Props: P-CG-4 | Done when: P-CG-4 passes.
- [ ] **CG-08** Copy_Lint engine and English wordlist; dose pattern; em dash rule; exact-quote allowlist. | P0 | Deps: CG-02 | Reqs: R5.1 to R5.3, R5.5 | Props: P-CG-6 | Done when: P-CG-6 passes; README, Devpost, and demo narration are in scan scope.
- [ ] **CG-09** Bangla wordlist, Bangla dose units and numerals, flagged `draft`. Add an entry to Reviews for Koushik via the conductor. | P0 | Deps: CG-08 | Reqs: R5.1, R5.4 | Props: P-CG-6 | Done when: Bangla fixtures fail and pass as expected.
- [ ] **CG-10** Skeleton_Vocab_Check with the vocabulary data file; reports file and line. | P0 | Deps: CG-02 | Reqs: R6 | Props: P-CG-7 | Done when: P-CG-7 passes; running it on a clean `/skeleton` exits 0.
- [ ] **CG-11** Hook spike: confirm in Kiro the available hook events, the file format, whether a pre-tool hook can block a write, and how it receives the proposed content. Record the result in `docs/run/DECISIONS.md` (through the conductor) and in the devlog. | P0 | Deps: none | Reqs: R4.5 | Props: none | Done when: a throwaway hook has been shown to block, or the fallback mode is chosen and written down.
- [ ] **CG-12** `guardrails guard` command, `guard-clinical-data` hook (and the post-edit fallback if needed), hook log append. | P0 | Deps: CG-05, CG-11 | Reqs: R4.1 to R4.3, R4.5 | Props: P-CG-5 | Done when: P-CG-5 passes; a manual uncited edit by an agent is blocked with the message in `design.md` section 4.
- [ ] **CG-13** Hook tests (blocks uncited, allows cited), clinical sandbox fixture, scripted prompt and expected message saved for the demo. Rehearse once and save the output, labeled as a test. | P0 | Deps: CG-12 | Reqs: R4.4, R4.6 | Props: P-CG-5 | Done when: tests pass; `docs/demo/kiro-deep-dive.md` hand-off note sent to the Release lane.
- [ ] **CG-14** Copy lint on-save hook; merge-gate command `guardrails all`; CI step wired (type check, fast tests, all checks). | P0 | Deps: CG-06, CG-07, CG-08, CG-10 | Reqs: R3.3, R5.5, R6.3 | Props: P-CG-12 | Done when: CI shows the checks on a pull request; a seeded failure turns CI red.
- [ ] **CG-15** Fixture sets and determinism tests for every check; the 1,000-case full-suite mode and a fast mode via an environment variable. | P0 | Deps: CG-14 | Reqs: R13 | Props: P-CG-12 | Done when: each check has failing and passing fixtures; shuffling input order does not change reports.
- [ ] **CG-16** Release_Gate: `guardrails release` runs all checks, the full property suite, e2e (incl. live URLs), accessibility scan, network silence; saves JSON under `docs/run/gate-results/`. Components not yet built are stubs that return "could not run" (exit 2, so the gate fails). | P0 | Deps: CG-14 | Reqs: R9 | Props: P-CG-8 | Done when: P-CG-8 passes with stub components.
- [ ] **CG-17** README generator for Sources and Limitations between markers, plus the freshness check. | P0 | Deps: CG-03, CG-07 | Reqs: R10 | Props: P-CG-9 | Done when: P-CG-9 passes.
- [ ] **CG-18** Translation review: `translations.json` schema check, missing-entry failure, draft-notice contract for apps, handoff list generator. | P0 | Deps: CG-03 | Reqs: R11 | Props: P-CG-10 | Done when: P-CG-10 passes; each app task list links to the contract.
- [ ] **CG-19** Emergency-number check (verified official source, stray phone patterns, fallback text contract). | P0 | Deps: CG-03 | Reqs: R12 | Props: P-CG-11 | Done when: P-CG-11 passes.

## P1

- [ ] **CG-20** On-save property hook for `skeleton/**/*.ts`: fast suite, print seed and shrunk counterexample. | P1 | Deps: CG-11, skeleton property tests exist | Reqs: R7 | Props: none | Done when: a seeded broken invariant shows the counterexample in the hook output.
- [ ] **CG-21** Devlog hook after a spec task completes, with the "do not claim unused features" instruction. | P1 | Deps: CG-11 | Reqs: R8 | Props: none | Done when: the hook fires after a task and a devlog line is appended.
- [ ] **CG-22** Skeleton vocabulary on-save hook. | P1 | Deps: CG-10, CG-11 | Reqs: R6 | Props: P-CG-7 | Done when: saving a file with a banned word shows the finding.

## P2

- [ ] **CG-23** Hook-log summary script that turns `hook-log.jsonl` into a table for the evidence map (real catches only; tests excluded by a `kind` field). | P2 | Deps: CG-12 | Reqs: R4.3, R4.4 | Props: none | Done when: output lists blocks with time, file, and rule id.
- [ ] **CG-24** Stale-record dashboard in `docs/clinical/`: which rules depend on which verification records. | P2 | Deps: CG-04 | Reqs: R2.5 | Props: P-CG-3 | Done when: generated file matches the data.

## Order and critical path

CG-01 → CG-02 → CG-03 → CG-04 → CG-05 → CG-12 → CG-13. CG-11 (spike) runs first, in parallel. CG-08 and CG-10 run in parallel with CG-03 to CG-05. CG-14 joins them for the merge gate; this is the item the build-system merge gate waits on, so it is the first target for G2.

## Traceability

| Req | Tasks | Props |
|---|---|---|
| R1 | CG-01, CG-03 | P-CG-1 |
| R2 | CG-04, CG-05, CG-07 | P-CG-2, 3, 4 |
| R3 | CG-05, CG-06, CG-14 | P-CG-2 |
| R4 | CG-11, CG-12, CG-13 | P-CG-5 |
| R5 | CG-08, CG-09, CG-14 | P-CG-6 |
| R6 | CG-10, CG-22 | P-CG-7 |
| R7 | CG-20 | none (hook) |
| R8 | CG-21 | none (hook) |
| R9 | CG-16 | P-CG-8 |
| R10 | CG-07, CG-17 | P-CG-9 |
| R11 | CG-18 | P-CG-10 |
| R12 | CG-19 | P-CG-11 |
| R13 | CG-15 | P-CG-12 |
