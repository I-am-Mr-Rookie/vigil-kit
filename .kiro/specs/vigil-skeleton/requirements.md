# Requirements Document

> **Draft input.** Written outside Kiro on 2026-12-03 (Asia/Dhaka) as a starting point; see `docs/PROVENANCE.md`. Kiro: analyze these requirements for ambiguity, conflicts, gaps, and testability, then refine them, logging each meaningful change in the "Kiro review log" at the end. After that, generate `design.md` (with correctness properties) and `tasks.md`. These requirements say what must be true, not how to build it.

## Introduction

Vigil_Core is the domain-agnostic skeleton shared by every Vigil Kit app. It:

- records caregiving events offline;
- turns cited rules into alerts;
- guards against double dosing;
- produces handoff summaries;
- moves logs between phones without a server;
- provides night-use UI primitives.

Apps supply event types, cited rules, copy, themes, and demo scenarios. Vigil_Core contains no app vocabulary and no clinical numbers.

Priorities: **P0** is required for submission; **P1** is strongly wanted; **P2** is only for when the run is ahead of schedule.

## Glossary

- **Vigil_Core**: the shared skeleton in `/skeleton`.
- **App**: a product built on Vigil_Core (Witching Hour, Dengue Vigil).
- **Watch**: one cared-for person (a baby or a patient) and their log.
- **Caregiver**: a person using an App. Each device carries a caregiver label (for example "Ma", "Baba", "Nani").
- **Event**: an immutable record of something observed or done. It has an id, Watch, type, occurred-at time, recorded-at time, caregiver label, and type-specific data.
- **Void_Event**: an Event that cancels an earlier Event by id.
- **Event_Log**: all Events of one Watch.
- **Projection**: a value derived only from the Event_Log and the current time (for example: time since the last event of a type, counts, phases).
- **Rule**: a declarative, cited condition over Projections that yields an Alert.
- **Citation**: a source id, locator, verbatim quote, derivation note, and accessed date.
- **Alert**: the output of a Rule. It has a severity (info, due, urgent), a plain-language message, a Citation, and a state (open, acknowledged, resolved).
- **Medicine_Plan**: a caregiver-entered medicine name (free text), minimum interval, and maximum doses per 24 hours, all copied from a prescription or label.
- **Dose_Guard**: the Rule family that computes when the next dose of a Medicine_Plan is allowed.
- **Handoff_Summary**: a compact text summary for the next caregiver or a clinician.
- **Bundle**: an export of one or more Event_Logs for moving between devices.
- **Clock**: the source of the current time; injectable for tests and demos.
- **Demo_Watch**: a Watch seeded from a scripted scenario and clearly labeled as demo data.

## Requirements

### Requirement 1: Event log

**Priority:** P0

**User Story:** As a caregiver, I want every action I log kept exactly as recorded, so that the record can be trusted at 3 a.m. and by a doctor later.

#### Acceptance Criteria

1. WHEN a caregiver logs an Event, THE Vigil_Core SHALL persist it on the device with a unique id, occurred-at time, recorded-at time, and caregiver label before confirming it.
2. THE Vigil_Core SHALL never modify or delete a stored Event. Corrections SHALL be recorded as Void_Events or new Events.
3. WHEN a caregiver sets an occurred-at time in the past, THE Vigil_Core SHALL accept it and order every Projection by occurred-at time.
4. IF an occurred-at time is more than 5 minutes later than the Clock's current time, THEN THE Vigil_Core SHALL reject the Event with a clear message.
5. WHEN an Event is logged, THE App SHALL offer an undo for 10 seconds. Undo SHALL record a Void_Event.
6. IF an Event fails validation for its type, THEN THE Vigil_Core SHALL reject it and leave the Event_Log unchanged.
7. THE Vigil_Core SHALL keep every confirmed Event through App restarts, device restarts, and App updates, verified by reopening the store and by a browser reload.

### Requirement 2: Projections

**Priority:** P0

**User Story:** As a caregiver, I want to see what happened last and how long ago, so that I never rely on memory.

#### Acceptance Criteria

1. THE Vigil_Core SHALL compute every Projection deterministically from the Event_Log and the Clock alone.
2. THE Vigil_Core SHALL treat a voided Event exactly as if it had never been logged.
3. THE Vigil_Core SHALL compute all Projections, Rules, and the Handoff_Summary for a Watch with 5,000 Events and the App's full rule set in under 100 ms, measured as the median of 20 runs in the automated test.
4. WHILE an App is open, THE Vigil_Core SHALL refresh time-dependent Projections and Alerts at least every 30 seconds, and within 1 second after any new Event.

### Requirement 3: Cited rule engine

**Priority:** P0

**User Story:** As a caregiver, I want every alert to come from a published rule I can read, so that I can trust it and show it to a doctor.

#### Acceptance Criteria

1. THE Vigil_Core SHALL support these declarative Rule kinds:
   - time elapsed since the last Event of a type;
   - minimum interval between Events;
   - count of Events in a rolling window;
   - threshold on a recorded value;
   - checklist answers;
   - phase derived from the time elapsed since an anchor Event.
2. IF a Rule lacks a complete Citation, THEN THE Vigil_Core SHALL refuse to load it and SHALL report the Rule and the missing field.
3. THE Vigil_Core SHALL evaluate Rules deterministically, with results identical to a simple reference model on generated inputs.
4. WHERE a Rule depends on a caregiver-entered parameter, THE Vigil_Core SHALL require the caregiver to enter it and SHALL NOT supply a default.
5. WHEN an Event that feeds a Rule is voided, THE Vigil_Core SHALL re-evaluate the Rule and close or reopen its Alerts accordingly.
6. THE Vigil_Core SHALL let an App disable a Rule through configuration, without code changes.

### Requirement 4: Alerts and "Why am I seeing this?"

**Priority:** P0

**User Story:** As a caregiver, I want alerts I can acknowledge and understand, so that I act on the right thing.

#### Acceptance Criteria

1. WHEN a Rule's condition becomes true, THE Vigil_Core SHALL open an Alert with its severity, plain-language message, and the Rule's Citation.
2. WHEN a caregiver acknowledges an Alert, THE Vigil_Core SHALL record who acknowledged it and when, as a log Event (so it moves between devices), and SHALL keep the Alert visible as acknowledged until its condition clears.
3. WHEN an Alert's condition clears, THE Vigil_Core SHALL mark it resolved and keep it in history.
4. WHILE an urgent Alert is open, THE App SHALL pin it above all other content on every screen.
5. WHEN a caregiver asks "Why am I seeing this?", THE App SHALL show the verbatim quote, source name, locator, link, and derivation note.
6. THE Vigil_Core SHALL produce Alerts only from loaded Rules.

### Requirement 5: Dose_Guard

**Priority:** P0

**User Story:** As a tired caregiver sharing duty with someone else, I want the app to stop a dose given too early, so that a double dose cannot happen.

#### Acceptance Criteria

1. WHEN a caregiver creates a Medicine_Plan, THE Vigil_Core SHALL require a name, a minimum interval, and a maximum number of doses per 24 hours, labeled "from your prescription/label". It SHALL offer no defaults and no suggestions.
2. THE Dose_Guard SHALL treat a proposed dose at time p as too soon if any non-voided dose of that Medicine_Plan has an occurred-at time less than the minimum interval away from p, before or after p, and as over the maximum if any 24-hour window containing p would then hold more than the maximum number of doses. The next allowed time is the earliest instant at or after p where neither holds. It SHALL count doses from all caregivers and all imported Bundles.
3. WHEN a caregiver logs a dose before the next allowed time, or beyond the 24-hour maximum, THE App SHALL block it by default and show who gave the last dose, when, and when the next dose is allowed.
4. WHERE a caregiver overrides a block, THE Vigil_Core SHALL require a reason, record the override, and show it in history and in Handoff_Summaries.
5. THE Vigil_Core SHALL have no field, input, or output for a dose amount or strength, and the automated check SHALL fail if one is added.
6. WHEN doses recorded on another device are merged in, THE Dose_Guard SHALL recompute, and SHALL open an Alert if the merged history breaks the interval or the 24-hour maximum.

### Requirement 6: Handoff_Summary

**Priority:** P0

**User Story:** As a caregiver ending my shift, I want a short summary for the next person, so that nothing gets lost.

#### Acceptance Criteria

1. WHEN a caregiver requests a handoff, THE Vigil_Core SHALL produce a Handoff_Summary for a chosen period, by default the time since the last handoff. It SHALL list last occurrences, counts, each Medicine_Plan's next allowed time, and every open or acknowledged Alert.
2. THE Handoff_Summary SHALL never omit an unresolved Alert.
3. THE App SHALL let the caregiver copy, share, or print the Handoff_Summary, all while offline.
4. THE Handoff_Summary SHALL show relative and absolute times in the caregiver's time zone, and an "as of" time.
5. WHEN a handoff is confirmed, THE Vigil_Core SHALL record a handoff Event.

### Requirement 7: Transfer between devices without a server

**Priority:** P0 (file transfer); P1 (criterion 4)

**User Story:** As two caregivers with separate phones, we want to combine our logs without an account, so that both of us see the full night.

#### Acceptance Criteria

1. THE Vigil_Core SHALL export one or all Watches as a Bundle that carries a schema version and an integrity check.
2. WHEN a Bundle is imported, THE Vigil_Core SHALL merge by Event id so that merging is commutative, associative, and idempotent, and SHALL report how many Events were added.
3. IF a Bundle fails its integrity check or has an unsupported schema version, THEN THE Vigil_Core SHALL reject it without changing any data and SHALL explain why.
4. THE App SHALL move a Bundle from phone to phone through camera-scannable codes, without network access.
5. THE App SHALL show, for each Watch, the time of the latest import that brought in Events from each other caregiver label.

### Requirement 8: Offline, installable, private

**Priority:** P0 (criteria 1 to 6); P1 (criterion 7)

**User Story:** As a caregiver with patchy data and privacy worries, I want the app to work without a connection and keep everything on my phone.

#### Acceptance Criteria

1. WHEN an App has loaded once, THE App SHALL work fully offline, including after a device restart.
2. THE App SHALL be installable to the home screen.
3. THE App SHALL store all data on the device and SHALL make no third-party network requests.
4. WHEN a new App version is available, THE App SHALL update without losing data and SHALL migrate stored data between schema versions.
5. WHEN a caregiver confirms "Delete all data", THE App SHALL erase every Watch on that device.
6. THE App SHALL tell caregivers that alerts appear only while the App is open, unless closed-app reminders exist and are enabled.
7. WHERE the platform allows it, THE App SHALL request persistent storage, and SHALL suggest an export after each confirmed handoff when persistence was not granted.

### Requirement 9: Time

**Priority:** P0

**User Story:** As a caregiver, I want times to stay right when I travel or my phone's clock changes, so that intervals are never wrong.

#### Acceptance Criteria

1. THE Vigil_Core SHALL store times in UTC together with the recording device's time-zone offset.
2. THE App SHALL show times in the device's current time zone, with relative times (for example "42 min ago").
3. THE Vigil_Core SHALL take every current-time reading from the Clock.
4. WHEN the device's time zone changes, THE Vigil_Core SHALL keep Event ordering and intervals correct.

### Requirement 10: Multiple Watches

**Priority:** P1

**User Story:** As a family caring for twins, or for several sick relatives in an outbreak, I want separate watches on one phone.

#### Acceptance Criteria

1. THE App SHALL support several Watches on one device, with a quick switcher.
2. THE App SHALL show an overview listing each Watch with its most severe open Alert.
3. THE Vigil_Core SHALL never mix Events from different Watches in Projections, Alerts, the Dose_Guard, or Handoff_Summaries.

### Requirement 11: Night UI primitives

**Priority:** P0

**User Story:** As a caregiver in a dark room holding a baby or a patient's hand, I want controls I can hit with one thumb without being blinded.

#### Acceptance Criteria

1. THE Vigil_Core SHALL provide UI primitives for:
   - large timers;
   - one-tap log buttons;
   - alert banners;
   - the "Why am I seeing this?" view;
   - the handoff view;
   - the undo bar.
2. THE primitives SHALL keep primary actions in the bottom 40% of the screen. Primary touch targets SHALL be at least 56×56 CSS px, and all others at least 48×48.
3. THE primitives SHALL meet WCAG 2.2 AA contrast in every theme, and SHALL work with screen readers and reduced-motion settings.
4. THE primitives SHALL be themeable enough that the two Apps look clearly different.
5. (Reserved. Skeleton design 3.11 `WakeLockToggle` and task SK-66 cite R11.5, but no criterion was ever written here. Kept empty so that R11.6 keeps its id.)
6. THE Vigil_Core SHALL provide a dock primitive: at most 4 destinations plus a More sheet, and a separate urgent pill beside it (DESIGN-SPEC SK-2 and SK-3). The shared e2e SHALL reach Settings, Handoff and Transfer through More.
5. WHERE the platform supports it, THE App SHALL keep the screen awake on request during a watch.

### Requirement 12: Localization

**Priority:** P0

**User Story:** As a Bangla-speaking caregiver, I want the app in my language, and I want to know when a translation has not been checked.

#### Acceptance Criteria

1. THE Vigil_Core SHALL support per-App string catalogs in English and Bangla, and SHALL switch language at any time without data loss.
2. THE Vigil_Core SHALL track each string's review status: source-verbatim, reviewed, or draft.
3. WHILE any displayed clinical string is a draft, THE App SHALL show a visible "translation pending review" notice.
4. THE App SHALL format dates, times, and numbers for the selected language, with a setting for Bangla or Western digits.
5. IF a string is missing in the selected language, THEN THE App SHALL show the English string, and the test suite SHALL fail on the missing string (missingKeys is non-empty).

### Requirement 13: Domain-agnostic skeleton

**Priority:** P0 (criteria 1 to 3); P2 (criterion 4)

**User Story:** As a developer, I want to build a new vigil app by writing configuration and data, not by forking the core.

#### Acceptance Criteria

1. THE Vigil_Core SHALL contain no app vocabulary and no clinical numbers, verified by an automated check that fails the build.
2. THE Vigil_Core SHALL let an App be defined by configuration and data: event types, Rules, strings, theme, and demo scenarios.
3. THE repository SHALL include a "Build your own vigil app" guide that shows how an App is assembled.
4. THE repository SHALL include a minimal third, non-clinical example app that proves the skeleton's reuse with little app code.

### Requirement 14: Demo mode

**Priority:** P0

**User Story:** As a judge or a demo recorder, I want to open a link and see a realistic scenario at a controlled time, so that I can understand the app in a minute.

#### Acceptance Criteria

1. WHEN a demo link is opened, THE App SHALL load the named scenario into a Demo_Watch clearly labeled "Demo".
2. WHILE a Demo_Watch is open, THE App SHALL let the viewer advance the Clock by preset steps and jump to scripted moments, both from on-screen controls and from the link.
3. THE App SHALL render identical output (same DOM text and same screenshot at 390x844) for the same scenario and Clock time, on repeated runs.
4. WHEN a demo is reset or closed, THE App SHALL leave the device's real Watches untouched.
5. THE App SHALL NOT offer Clock controls for real Watches.

### Requirement 15: Correctness properties

**Priority:** P0

**User Story:** As a maintainer, and as a judge, I want the safety-critical behaviors proven over many generated cases, so that trust does not rest on a handful of examples.

#### Acceptance Criteria

1. THE test suite SHALL include property-based tests, each mapped to a requirement id, covering at least these properties:
   1. Projections and Alerts do not depend on the order in which Events were recorded or merged, given the same occurred-at times.
   2. Export followed by import reproduces an identical Event_Log.
   3. Merge is commutative, associative, and idempotent.
   4. The Dose_Guard never accepts a dose without an override if it is earlier than the latest dose plus the interval or beyond the 24-hour maximum, for any history, including merged histories.
   5. Every Handoff_Summary contains every unresolved Alert.
   6. A voided Event is equivalent to an absent Event for every Projection and Alert.
   7. Rolling-window counts equal a brute-force count.
   8. An elapsed-time Alert, once open, stays open as time advances until a qualifying Event or a void changes its inputs.
   9. Projections and Alerts do not depend on the display time zone.
2. THE full suite SHALL run each property with at least 1,000 generated cases, with shrinking. On failure it SHALL report the seed and the shrunk counterexample.
3. THE test suite SHALL keep every shrunk counterexample found as a permanent regression test.

### Requirement 16: App extension hooks

**Priority:** P0

**User Story:** As an app author, I want a small set of declared hooks in the contract, so that an app never has to fork shared screens or work around the core.

#### Acceptance Criteria

1. THE AppConfig SHALL accept an optional `handoffExtras` function that returns app-computed text lines. THE `renderHandoffText` function SHALL place them after the core lines and before notes, count them toward the line budget, and never drop plan lines or open Alert lines to make room.
2. THE AppConfig SHALL accept an optional `langs` list. `missingKeys` SHALL check only the listed languages (default: all).
3. THE `FieldDef` kinds SHALL include `date` (stored as an Instant at local-day midnight).
4. THE `elapsed` rule `event` SHALL accept a list of selectors (the latest qualifying event of any of them anchors the episode).
5. THE `checklist` rule SHALL support answers `yes`, `no`, and `unsure`, and an `any` test over a chosen subset of answers. THE Alert `cause` SHALL list the ids of the items that triggered it.
6. The help slot is the urgent pill, beside the dock pill, at least 56 x 56. It keeps a `tone` token. THE shell SHALL offer a theme variant toggle when `AppConfig.themes` has more than one entry.
7. THE contract SHALL define `HelpConfig` and `FirstRunConfig` field lists (design 3.14).
8. Requests that have an app-side workaround with no safety cost SHALL be declined and logged in the Kiro review log.
## Kiro review log

Kiro appends one row per meaningful refinement: `date time (Asia/Dhaka) | requirement ids | change | why | impact on design or tasks`.

2026-12-03 04:10 (Asia/Dhaka) | R2.3 | Scope (rules plus handoff, full rule set) and method (median of 20 runs) defined. | "Mid-range phone profile" was not testable. | P-SK-19.
2026-12-03 04:10 (Asia/Dhaka) | R5.2, R5.3 | Dose_Guard checks doses on both sides of the proposed time and every 24 h window containing it; next allowed time defined. | "Latest dose plus interval" lets a backdated or merged dose slip under the interval. "Never early under any order" needs the symmetric rule. | P-SK-6, P-SK-7; design 3.6.
2026-12-03 04:10 (Asia/Dhaka) | R4.2 | Acknowledgement is a log Event. | Acks must sync between phones and survive merges. | Reserved type core.ack.
2026-12-03 04:10 (Asia/Dhaka) | R5.5 | Now a structural limit (no dose-amount field) checked automatically. | "Never display or compute" was not testable. | Vocab/number check.
2026-12-03 04:10 (Asia/Dhaka) | R14.3 | "Same screens" = identical DOM text and 390x844 screenshot. | Ambiguous. | E2E snapshot.
2026-12-03 04:10 (Asia/Dhaka) | R1.7 | Persistence verified by store reopen and browser reload. | Needed a concrete test. | P-SK-13.
2026-12-03 04:10 (Asia/Dhaka) | R7.5 | "Last received" = latest import time per other caregiver label. | No server, so no other definition. | Stored in meta.
2026-12-03 04:10 (Asia/Dhaka) | R8.7 | Export suggestion triggered after handoff when persistence not granted. | Trigger was unspecified. | UI task.
2026-12-03 04:10 (Asia/Dhaka) | R12.5 | Tied to missingKeys. | Testable hook. | P-SK-20.
2026-12-03 04:10 (Asia/Dhaka) | R3.1, R4 | Rule kinds have closed-form episode semantics; resolved history derives from the log. | Alerts must be reproducible from events alone (R2.1). | design 3.4; P-SK-5.
2026-12-03 04:10 (Asia/Dhaka) | R5.4, R5.6 | Overridden doses are exempt from violation alerts but count in later checks. | Avoid a permanent alert after a reasoned override while keeping later doses safe. | doseViolations.
2026-12-03 04:10 (Asia/Dhaka) | R1.4 | Future-time check applies to local entry, not imports. | Sender clock may differ. | design section 4.
2026-12-03 04:10 (Asia/Dhaka) | Clinical safety | No requirement weakened. Free text limited to caregiver label, plan name, override reason, void reason. No caregiver parameter has a default. | Keep steering intact. | none.

2026-12-03 04:15 (Asia/Dhaka) | R16 (new) | Added App extension hooks: handoffExtras, langs, date field, elapsed selector list, three-state checklist with cause ids, help slot placement and tone, theme toggle, HelpConfig and FirstRunConfig definitions. | Accepted from witching-hour design 10 (SK-REQ-1, 3, 5, 6, 7, 8) and dengue-vigil design 8 (SR-1, 3, 4, 8, 10) before the SK-08 freeze. Declined: SK-REQ-2 (core note type; notes are P2, free text stays limited to R-listed places), SK-REQ-4 (activeAfter; rule stays disabled), SR-2 (banner from PhaseState), SR-5 (clinical-guardrails owns the citation check for both apps), SR-6 (app-owned timer), SR-7 (workaround: startAt on day 1), SR-9 (parallel map). | design 3.14, 3.10; tasks SK-02, SK-22, SK-42, SK-50, SK-61.

2026-12-03 16:07 (Asia/Dhaka) | R11.6 (new), R11.5 (reserved) | Added R11.6: the dock primitive (at most 4 destinations plus a More sheet) and a separate urgent pill beside it (DESIGN-SPEC SK-2, SK-3); the shared e2e reaches Settings, Handoff and Transfer through More. R11.5 was cited by design 3.11 (WakeLockToggle) and task SK-66 but never written, so it is kept as a reserved, empty item so that Markdown numbering keeps R11.6 at 6. | UI v2, Koushik's decision 2026-12-03. | ui-v2 U2-R9, U2-R10, U2-R1; tasks U2-A02, U2-A03, U2-A08.
2026-12-03 16:07 (Asia/Dhaka) | R16.6 | "THE AppShell SHALL render the help slot above any bottom navigation, at least 56 by 56 CSS px" replaced by "The help slot is the urgent pill, beside the dock pill, at least 56 x 56." The tone token and the theme toggle sentence are kept. | UI v2, Koushik's decision 2026-12-03. | ui-v2 U2-R10; task U2-A03; skeleton task SK-61's acceptance text is superseded by U2-A03.
