# Requirements Document

> **Status.** Refined by Kiro (spec steward, dispatch G1-CG) on 2026-12-03 from a draft written outside Kiro; see `docs/PROVENANCE.md`. Every change is in the "Kiro review log" at the end. These requirements say what must be true, not how to build it. `design.md` and `tasks.md` sit beside this file.

## Introduction

The clinical guardrails make Vigil Kit's safety rules mechanical:

- every clinical threshold carries a verified citation;
- forbidden wording cannot ship;
- the skeleton stays free of clinical content;
- Kiro hooks enforce all of this while agents build.

The rules themselves live in the clinical-safety steering. This spec makes them checkable. Where this spec and the steering differ, the steering wins and the difference is logged.

Priorities: **P0** is required for submission; **P1** is strongly wanted; **P2** is only for when the run is ahead of schedule.

## Glossary

- **Clinical_Data**: an App's rule data and clinical strings (thresholds, warning signs, help lists, medicine-avoid text, emergency numbers). It lives only in app-owned data files, never in UI code.
- **Clinical_Number**: any numeral, number word, or Bangla numeral in Clinical_Data or user-facing text that states a duration, count, age, temperature, volume, dose, or frequency.
- **Source_Registry**: the machine-readable list of sources that Clinical_Data may cite (`docs/clinical/sources.json`).
- **Source_Audit**: the machine-readable record of how each quote was verified (`docs/clinical/audit.json`). One Verification_Record per quote.
- **Verification_Record**: one Source_Audit entry: quote id, source id, locator, observed text, normalized match result, deviation, date, verifier, method and version checked.
- **Quote**: a contiguous verbatim passage from a source, stored in Clinical_Data with its source id and locator. A Quote contains no ellipsis and no editing.
- **Normalized_Text**: text after the normalization defined in `design.md` (Unicode NFC, whitespace collapsed, curly quotes straightened). Dashes and digits are never changed.
- **Citation_Check**: an automated check of the Citations in Clinical_Data.
- **Copy_Lint**: an automated check of user-facing wording in English and Bangla.
- **Skeleton_Vocab_Check**: the automated check that `/skeleton` holds no app vocabulary and no Clinical_Number.
- **Guard_Hook**: a Kiro hook that runs before agent edits to Clinical_Data.
- **Release_Gate**: the full check that runs before any deploy or release.
- **Translation_Review**: the review status of each Bangla clinical string.
- **Disabled_Rule**: a Rule or string whose `status` is `disabled`, with a reason. The apps never load it.

## Requirements

### Requirement 1: Source registry

**Priority:** P0

**User Story:** As a reviewer, I want every clinical source listed in one place with its status, so that I can audit what the apps rely on.

#### Acceptance Criteria

1. THE repository SHALL keep a Source_Registry. Each entry SHALL record the source's id, title, publisher, URL, version or date, accessed date, hierarchy level (`who`, `national`, `peer-reviewed`, `professional`), language, and status (`candidate`, `verified`, or `rejected`).
2. THE Source_Registry SHALL admit only sources allowed by the source hierarchy in the clinical-safety steering. An entry at any other level, or a blog, forum, commercial health site, or AI-generated summary, SHALL fail validation.
3. A source SHALL have status `verified` only if at least one Verification_Record exists for it, and the record's method names the page or document version checked.
4. Source ids SHALL be unique, stable, and lower-case (for example `who-dengue-factsheet`). Renaming an id SHALL fail the check unless every reference changes in the same commit.

### Requirement 2: Quote verification

**Priority:** P0

**User Story:** As a caregiver relying on a quoted rule, I want each quote checked against the real source, so that the app never misquotes WHO.

#### Acceptance Criteria

1. WHEN Clinical_Data cites a Quote, THE clinical sources lane SHALL verify it verbatim against the live source. It SHALL record in the Source_Audit the date, the locator, the exact text as found, and any deviation.
2. A Quote SHALL count as verified only if its Normalized_Text is a substring of the Normalized_Text of the observed text in its Verification_Record. The check SHALL be automatic.
3. IF a Quote cannot be verified, THEN the Rule or string that uses it SHALL be a Disabled_Rule, and SHALL be listed under Limitations in the README. A Disabled_Rule SHALL NOT be loaded by any App.
4. THE Source_Audit SHALL record which agent verified each Quote, and how: the page or document version checked.
5. WHEN a source's version or accessed date in the Source_Registry changes, THE Verification_Records for it SHALL be marked stale until re-verified, and the Citation_Check SHALL fail on any shipped Rule that depends on a stale record.
6. WHERE a source gives a range, THE derivation note SHALL name the bound that fires earliest and SHALL say so, as the clinical-safety steering requires. The Citation_Check SHALL fail a Rule whose Quote contains a range and whose derivation note lacks a `range` declaration.

### Requirement 3: Citation check

**Priority:** P0

**User Story:** As a maintainer, I want the build to fail on any uncited or unverified clinical number, so that one can never slip in.

#### Acceptance Criteria

0. THE Citation_Check SHALL fail the build IF any quote string in Clinical_Data (`quotes.json`, `QUOTE-AUDIT.md`, app citation data) contains U+FFFD (the replacement character) or is not valid UTF-8.
1. THE Citation_Check SHALL fail the build IF any Rule:
   - lacks a complete Citation (source id, locator, verbatim quote, derivation note, accessed date, verification record id);
   - cites a source that is not in the Source_Registry, or not `verified`;
   - has a Quote that is not verified under Requirement 2.2;
   - has a numeric parameter that appears in neither its Quote nor its derivation note.
2. THE Citation_Check SHALL fail the build IF a Clinical_Number appears in App UI code outside Clinical_Data. Numbers that are not clinical (layout sizes, array indexes, version strings, durations of animation) SHALL be allowed only through a reviewed allowlist file, each entry with a reason.
3. THE Citation_Check SHALL run in the merge gate, and SHALL report each failure with its file and rule id.
4. WHERE a parameter is entered by the caregiver (medicine interval, maximum doses per 24 hours), THE Citation_Check SHALL fail the build IF Clinical_Data gives it a default value. The UI label "from your prescription/label" SHALL be required for these fields.

### Requirement 4: Guard hook

**Priority:** P0

**User Story:** As the person responsible for this build, I want Kiro itself to stop an agent from adding an uncited threshold, so that safety does not depend on every agent remembering the rules.

#### Acceptance Criteria

1. THE repository SHALL include a Guard_Hook, tracked under `/.kiro/hooks/`, that runs before agent file edits to Clinical_Data. It SHALL block any edit that adds or changes a threshold or clinical string without a complete Citation.
2. THE Guard_Hook SHALL use the same checker code as the Citation_Check, so that the hook and the merge gate cannot disagree.
3. WHEN the Guard_Hook blocks an edit, THE Guard_Hook SHALL explain why and how to fix it, and SHALL append the event to a hook log (`docs/kiro/hook-log.jsonl`) with time, file, rule id, and reason.
4. THE repository SHALL include tests proving that the Guard_Hook blocks an uncited threshold and allows a cited one. A test that exercises the hook SHALL be labeled as a test in the evidence record, never as a catch.
5. IF Kiro cannot block an edit before it is written, THEN a post-edit hook SHALL run the same checker and tell the agent to revert, and the merge gate SHALL remain the hard stop. The chosen mode SHALL be recorded in `docs/run/DECISIONS.md`.
6. THE repository SHALL include a sandbox fixture that the Guard_Hook also covers, plus one scripted prompt that makes an agent try an uncited change there. The `release-and-demo` spec uses it for the live hook moment. The sandbox SHALL never be loaded by an App.

### Requirement 5: Copy lint

**Priority:** P0

**User Story:** As a caregiver, I want the app never to reassure me falsely or hint at a dose, in either language.

#### Acceptance Criteria

1. THE Copy_Lint SHALL scan every user-facing string, in English and Bangla, for the forbidden categories in the clinical-safety steering: diagnosis, reassurance, dose amounts, risk prediction ("likely", "unlikely", scores), and medicine-name presets.
2. THE Copy_Lint SHALL allow a flagged phrase only inside a Quote that is registered in Clinical_Data, matched by exact Normalized_Text, and only when the string is rendered as that Quote.
3. THE Copy_Lint SHALL also fail on an em dash in UI text, the README, and the Devpost text.
4. THE forbidden wordlists SHALL be data files, one per language, each entry with its category. The Bangla list SHALL be flagged draft until Koushik reviews it.
4a. THE Copy_Lint wordlists SHALL be scoped per app: each app carries its own scope file, and a term is checked only against that app's strings. A unit field the app itself defines (for example the Witching Hour bottle `ml/oz` field) SHALL NOT trip the dose-unit pattern that Dengue Vigil uses. The dose-unit pattern still applies to every app's medicine and plan strings.
5. THE Copy_Lint SHALL run in the merge gate, and on save through a Kiro hook, and SHALL report each match with file, line, matched text, and category.

### Requirement 6: Skeleton vocabulary check

**Priority:** P0

**User Story:** As a judge assessing the skeleton, I want proof that the core is truly domain-agnostic.

#### Acceptance Criteria

1. THE Skeleton_Vocab_Check SHALL implement the check required by `vigil-skeleton` Requirement 13: the build fails if app vocabulary or any Clinical_Number appears in `/skeleton`, in code, comments, tests, fixtures, and docs inside it.
2. THE vocabulary list SHALL be a data file that includes at least the terms in the structure steering (feed, diaper, nappy, dengue, platelet, vomit, urine, fever). Matching SHALL be case-insensitive and whole-word.
3. THE Skeleton_Vocab_Check SHALL run in the merge gate, and SHALL report each match with its file and line.
4. A mechanism for a reviewed exception SHALL NOT exist. The vocabulary check scans `/skeleton` only and is not affected by per-app Copy_Lint scope. A needed word is removed from `/skeleton` instead.

### Requirement 7: On-save property tests

**Priority:** P1

**User Story:** As an agent editing the core, I want property tests to run as I save, so that I learn about a broken invariant within seconds.

#### Acceptance Criteria

1. THE repository SHALL include a Kiro hook that runs the fast property-test suite when `/skeleton` source files are saved, and SHALL report failures with the shrunk counterexample.
2. WHEN the fast suite fails, THE hook output SHALL include the seed, so that the failure reruns.

### Requirement 8: Devlog hook

**Priority:** P1

**User Story:** As the person writing the Kiro write-up, I want evidence captured at the moment work finishes, so that nothing is reconstructed from memory.

#### Acceptance Criteria

1. THE repository SHALL include a Kiro hook that, after a spec task completes, prompts the agent to append a devlog entry: time, task id, Kiro features, output, why it mattered, link.
2. THE hook prompt SHALL tell the agent not to claim a feature it did not use.

### Requirement 9: Release gate

**Priority:** P0

**User Story:** As the person shipping this, I want one check that must pass before anything goes live.

#### Acceptance Criteria

1. WHEN a deploy or release is requested, THE Release_Gate SHALL run, and SHALL block on any failure:
   - the Citation_Check, Copy_Lint, and Skeleton_Vocab_Check;
   - the full property suite (at least 1,000 generated cases per property);
   - every end-to-end journey, including the live URLs after deploy;
   - the accessibility scan;
   - the network-silence check.
2. THE Release_Gate SHALL save each result with the commit id and time under `docs/run/gate-results/`, one JSON file per run.
3. THE Release_Gate SHALL report which component failed and SHALL exit non-zero on any failure, including a component that could not run.

### Requirement 10: Sources in the README

**Priority:** P0

**User Story:** As a judge, I want to see exactly which sources the apps rely on.

#### Acceptance Criteria

1. THE README Sources section SHALL be generated from the Source_Registry. It SHALL list, with links, only the verified sources used by shipped Rules and strings.
2. THE README Limitations section SHALL list each Disabled_Rule with its reason, generated from the same data.
3. THE generated sections SHALL be checked: the build fails if they differ from fresh output.

### Requirement 11: Translation review

**Priority:** P0

**User Story:** As Koushik, reviewing the Bangla after the run, I want one list of every clinical string to check.

#### Acceptance Criteria

1. THE Translation_Review SHALL list each Bangla clinical string with its id, English source string, origin (`official` or `draft-translation`), status (`draft` or `reviewed`), and reviewer.
2. WHEN a string is marked reviewed, THE App SHALL stop showing the draft notice for it. WHILE it is not reviewed, THE App SHALL show the notice.
3. THE final handoff SHALL include the list of strings still in draft, generated from the Translation_Review.
4. A string with origin `official` SHALL carry a Source_Registry id and Quote like any other cited string. A `draft-translation` SHALL NOT be presented as a quote.
5. THE check SHALL fail the build IF a Bangla clinical string exists in app data with no Translation_Review entry.

### Requirement 12: Emergency numbers

**Priority:** P0

**User Story:** As a caregiver in an emergency, I want any number the app shows to be correct.

#### Acceptance Criteria

1. THE Apps SHALL show an emergency number only if the Source_Registry holds a verified official source for it (a government `.gov.bd` page for Bangladesh numbers). Otherwise they SHALL show "Call your local emergency number".
2. THE check SHALL fail the build IF a telephone-number pattern appears in app code or data outside the emergency-numbers data file, or IF an entry in that file lacks a verified source id.

### Requirement 13: The checks are tested

**Priority:** P0

**User Story:** As a judge, I want proof that the guardrails catch what they claim to catch.

#### Acceptance Criteria

1. EACH check (Citation_Check, Copy_Lint, Skeleton_Vocab_Check, emergency-number check, Guard_Hook) SHALL have failing fixtures and passing fixtures in the repository, and a test that proves the check fails on the first and passes on the second.
2. EACH check SHALL be deterministic: the same files give the same report, in the same order.
3. THE correctness properties in `design.md` that concern the checks SHALL have property-based tests with at least 1,000 generated cases in the full suite.

## Kiro review log

`date time (Asia/Dhaka) | requirement ids | change | why | impact on design or tasks`

2026-12-03 04:00 | all | Added a status banner. Added a note that the steering wins on conflict. | The draft did not say which document governs. | None.
2026-12-03 04:00 | Glossary | Added Clinical_Number, Quote, Normalized_Text, Verification_Record, Skeleton_Vocab_Check, Disabled_Rule. Made Source_Registry and Source_Audit machine-readable files. | Criteria used these ideas without defining them, so they were not testable. | Schemas in `design.md`; tasks CG-01, CG-03.
2026-12-03 04:00 | 1.2, 1.3, 1.4 | Named the four hierarchy levels. Tied `verified` status to a Verification_Record. Added stable lower-case ids. | "Allowed by the hierarchy" was vague. A status with no evidence behind it can lie. | P-CG-1; task CG-03.
2026-12-03 04:00 | 2.2 | Defined "verbatim" as a normalized substring check against the observed text. | The draft said "verbatim" but gave no way to test it. | P-CG-3; task CG-04.
2026-12-03 04:00 | 2.3 | Replaced "Rule or string... disabled" with the Disabled_Rule state. | A disabled rule needs a stored reason, or the README cannot list it. | P-CG-4; tasks CG-07, CG-17.
2026-12-03 04:00 | 2.5 | Added stale-record handling. | A source can change after verification. | P-CG-3; task CG-04.
2026-12-03 04:00 | 2.6 | Added the earliest-bound range rule from the steering as a check. | The steering rule was not enforced by any requirement. | P-CG-2; task CG-05.
2026-12-03 04:00 | 3.1, 3.2 | Listed the complete Citation fields. Added a reviewed allowlist for non-clinical numbers. | A scan for numbers in UI code would otherwise fail on layout values. | P-CG-2; task CG-06.
2026-12-03 04:00 | 3.4 (new) | Caregiver-entered parameters must have no defaults. | The steering demands it; the draft had no check. | Task CG-05.
2026-12-03 04:00 | 4.2, 4.5 | Hook and gate share one checker. Added a fallback if Kiro cannot block pre-edit. | Two separate checkers drift apart. I could not confirm hook blocking behavior from the repository, so the mode needs a spike. | P-CG-5; tasks CG-11, CG-12.
2026-12-03 04:00 | 4.6 (new) | Added a sandbox fixture and a scripted prompt. | `release-and-demo` Requirement 5.3 needs a live hook moment that is safe and repeatable. | Task CG-13.
2026-12-03 04:00 | 5.1, 5.2, 5.4 | Added risk prediction and medicine presets to the categories. Allowlist is by exact registered Quote only. Wordlists are data, Bangla list is draft. | Steering forbids both; a loose allowlist would let reassurance through. | P-CG-6; tasks CG-08, CG-09.
2026-12-03 04:00 | 5.3 | Moved the em dash ban into Copy_Lint. | `release-and-demo` and the product steering ban em dashes; nothing checked it. | Task CG-08.
2026-12-03 04:00 | 6.2, 6.4 | Fixed the vocabulary list as data, whole-word, no exceptions. | A reviewed exception path would weaken the main proof for the skeleton. | P-CG-7; task CG-10.
2026-12-03 04:00 | 7.2 | Added the seed to failure output. | A shrunk counterexample must be replayable. | Task CG-20.
2026-12-03 04:00 | 9.1, 9.3 | Set the full-suite case count. Gate fails on a component that cannot run. | A gate that skips silently is worse than none. | P-CG-8; task CG-16.
2026-12-03 04:00 | 10.2, 10.3 | Added generated Limitations and a freshness check. | Hand-edited sections would drift from the registry. | P-CG-9; task CG-17.
2026-12-03 04:00 | 11.2 to 11.5 | Added the draft-notice rule, official versus draft origin, and a missing-entry failure. | A Bangla string with no review entry could ship silently. | P-CG-10; task CG-18.
2026-12-03 04:00 | 12.2 | Added a scan for stray phone numbers. | The draft only controlled the displayed number, not hard-coded ones. | P-CG-11; task CG-19.
2026-12-03 04:00 | 13 (new) | Added: every check has failing and passing fixtures, is deterministic, and its properties have 1,000-case tests. | The tech steering requires property tests; nothing proved the guardrails themselves work. | P-CG-12; task CG-15.
2026-12-03 04:00 | open | **Official Kiroween rules are unchecked.** The three Devpost pages returned 403 (see `docs/run/OFFICIAL-SOURCES.md`). This spec follows the steering as authority. Koushik, or an agent with a working browser, must compare the rules with this spec before G8. | No automated route to the pages exists. | `release-and-demo` task RD-01 tracks it.
2026-12-03 04:00 | open | No quote is verified yet. This spec invents no clinical number or quote. | Clinical-safety steering. | Clinical sources lane fills `docs/clinical/`.
2026-12-03 04:00 | open | Checker tools live in a new top-level folder `/tools/guardrails/`, which `structure.md` does not list. | The checks need a home that is neither `/skeleton` nor an app. | Conductor should log this in `docs/run/DECISIONS.md` or name another path.

2026-12-03 04:15 (Asia/Dhaka) | 3.0, 5.4a, 6.4 | Added: U+FFFD or invalid UTF-8 in any quote fails the citation check. Copy_Lint wordlists scoped per app. Vocabulary check stays skeleton-only. | Critic G1 findings 3 and 7: Q-007 and Q-010 contain corrupt characters; WH bottle ml/oz could trip the DV mL lint. | design 3 and 2.6; tasks CG-05, CG-08; new property cases in P-CG-3 and P-CG-6.
