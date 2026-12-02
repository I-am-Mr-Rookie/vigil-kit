# Requirements Document

> **Draft input.** Written outside Kiro on 2026-12-03 (Asia/Dhaka) as a starting point; see `docs/PROVENANCE.md`. Kiro: analyze these requirements for ambiguity, conflicts, gaps, and testability, then refine them, logging each meaningful change in the "Kiro review log" at the end. After that, generate `design.md` (with correctness properties) and `tasks.md`. These requirements say what must be true, not how to build it.

## Introduction

The clinical guardrails make Vigil Kit's safety rules mechanical:

- every clinical threshold carries a verified citation;
- forbidden wording cannot ship;
- the skeleton stays free of clinical content;
- Kiro hooks enforce all of this while agents build.

The rules themselves live in the clinical-safety steering. This spec makes them checkable.

Priorities: **P0** is required for submission; **P1** is strongly wanted; **P2** is only for when the run is ahead of schedule.

## Glossary

- **Clinical_Data**: an App's rule data and clinical strings (thresholds, warning signs, help lists, medicine-avoid text).
- **Source_Registry**: the list of sources that Clinical_Data may cite.
- **Source_Audit**: the record of how each quote was verified.
- **Citation_Check**: an automated check of the Citations in Clinical_Data.
- **Copy_Lint**: an automated check of user-facing wording in English and Bangla.
- **Guard_Hook**: a Kiro hook that runs before agent edits to Clinical_Data.
- **Release_Gate**: the full check that runs before any deploy or release.
- **Translation_Review**: the review status of each Bangla clinical string.

## Requirements

### Requirement 1: Source registry

**Priority:** P0

**User Story:** As a reviewer, I want every clinical source listed in one place with its status, so that I can audit what the apps rely on.

#### Acceptance Criteria

1. THE repository SHALL keep a Source_Registry. Each entry SHALL record the source's id, title, publisher, URL, version or date, accessed date, hierarchy level, language, and status (candidate, verified, or rejected).
2. THE Source_Registry SHALL admit only sources allowed by the source hierarchy in the clinical-safety steering.

### Requirement 2: Quote verification

**Priority:** P0

**User Story:** As a caregiver relying on a quoted rule, I want each quote checked against the real source, so that the app never misquotes WHO.

#### Acceptance Criteria

1. WHEN Clinical_Data cites a quote, THE clinical sources lane SHALL verify it verbatim against the live source. It SHALL record in the Source_Audit the date, the locator, the exact text as found, and any deviation.
2. IF a quote cannot be verified, THEN the Rule or string that uses it SHALL be disabled and listed under Limitations in the README.
3. THE Source_Audit SHALL record which agent verified each quote, and how: the page or document version checked.

### Requirement 3: Citation check

**Priority:** P0

**User Story:** As a maintainer, I want the build to fail on any uncited or unverified clinical number, so that one can never slip in.

#### Acceptance Criteria

1. THE Citation_Check SHALL fail the build IF any Rule:
   - lacks a complete Citation;
   - cites a source that is not in the Source_Registry, or not verified;
   - has a numeric parameter that appears in neither its quote nor its derivation note.
2. THE Citation_Check SHALL fail the build IF a clinical number appears in App UI code outside Clinical_Data.
3. THE Citation_Check SHALL run in the merge gate, and SHALL report each failure with its file and rule id.

### Requirement 4: Guard hook

**Priority:** P0

**User Story:** As the person responsible for this build, I want Kiro itself to stop an agent from adding an uncited threshold, so that safety does not depend on every agent remembering the rules.

#### Acceptance Criteria

1. THE repository SHALL include a Guard_Hook that runs before agent file edits to Clinical_Data. It SHALL block any edit that adds or changes a threshold or clinical string without a complete Citation.
2. WHEN the Guard_Hook blocks an edit, THE Guard_Hook SHALL explain why and how to fix it, and SHALL append the event to a hook log.
3. THE repository SHALL include tests proving that the Guard_Hook blocks an uncited threshold and allows a cited one.

### Requirement 5: Copy lint

**Priority:** P0

**User Story:** As a caregiver, I want the app never to reassure me falsely or hint at a dose, in either language.

#### Acceptance Criteria

1. THE Copy_Lint SHALL scan every user-facing string, in English and Bangla, for the forbidden categories in the clinical-safety steering: diagnosis, reassurance, dose amounts, and risk prediction.
2. THE Copy_Lint SHALL allow verbatim cited quotes registered in Clinical_Data.
3. THE Copy_Lint SHALL run in the merge gate, and on save through a Kiro hook.

### Requirement 6: Skeleton vocabulary check

**Priority:** P0

**User Story:** As a judge assessing the skeleton, I want proof that the core is truly domain-agnostic.

#### Acceptance Criteria

1. THE guardrails SHALL implement the check required by `vigil-skeleton` Requirement 13: the build fails if app vocabulary or clinical numbers appear in `/skeleton`.
2. THE check SHALL run in the merge gate, and SHALL report each match with its file and line.

### Requirement 7: On-save property tests

**Priority:** P1

**User Story:** As an agent editing the core, I want property tests to run as I save, so that I learn about a broken invariant within seconds.

#### Acceptance Criteria

1. THE repository SHALL include a Kiro hook that runs the fast property-test suite when `/skeleton` source files are saved, and SHALL report failures with the shrunk counterexample.

### Requirement 8: Devlog hook

**Priority:** P1

**User Story:** As the person writing the Kiro write-up, I want evidence captured at the moment work finishes, so that nothing is reconstructed from memory.

#### Acceptance Criteria

1. THE repository SHALL include a Kiro hook that, after a spec task completes, prompts the agent to append a devlog entry: feature, task, output, why, link.

### Requirement 9: Release gate

**Priority:** P0

**User Story:** As the person shipping this, I want one check that must pass before anything goes live.

#### Acceptance Criteria

1. WHEN a deploy or release is requested, THE Release_Gate SHALL run, and SHALL block on any failure:
   - the Citation_Check, Copy_Lint, and skeleton vocabulary check;
   - the full property suite;
   - every end-to-end journey, including the live URLs after deploy;
   - the accessibility scan;
   - the network-silence check.
2. THE Release_Gate SHALL save each result with the commit id and time under `docs/run/`.

### Requirement 10: Sources in the README

**Priority:** P0

**User Story:** As a judge, I want to see exactly which sources the apps rely on.

#### Acceptance Criteria

1. THE README Sources section SHALL be generated from the Source_Registry. It SHALL list, with links, only the verified sources used by shipped Rules and strings.

### Requirement 11: Translation review

**Priority:** P0

**User Story:** As Koushik, reviewing the Bangla after the run, I want one list of every clinical string to check.

#### Acceptance Criteria

1. THE Translation_Review SHALL list each Bangla clinical string with its English source, origin (official or draft translation), status, and reviewer.
2. WHEN a string is marked reviewed, THE App SHALL stop showing the draft notice for it.
3. THE final handoff SHALL include the list of strings still in draft.

### Requirement 12: Emergency numbers

**Priority:** P0

**User Story:** As a caregiver in an emergency, I want any number the app shows to be correct.

#### Acceptance Criteria

1. THE Apps SHALL show an emergency number only if the Source_Registry holds a verified official source for it. Otherwise they SHALL show "Call your local emergency number".

## Kiro review log

Kiro appends one row per meaningful refinement: `date time (Asia/Dhaka) | requirement ids | change | why | impact on design or tasks`.
