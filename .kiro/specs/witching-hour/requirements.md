# Requirements Document

> **Draft input.** Written outside Kiro on 2026-12-03 (Asia/Dhaka) as a starting point; see `docs/PROVENANCE.md`. Kiro: analyze these requirements for ambiguity, conflicts, gaps, and testability, then refine them, logging each meaningful change in the "Kiro review log" at the end. After that, generate `design.md` (with correctness properties) and `tasks.md`. These requirements say what must be true, not how to build it.

## Introduction

Witching_Hour is the Vigil Kit app for nights with a newborn (0 to 3 months). It is built only on Vigil_Core (see the `vigil-skeleton` spec). Two caregivers often alternate night shifts on separate phones. Witching_Hour helps them:

- log in two taps without typing;
- see at a glance how long it has been;
- never double-dose;
- hand over cleanly;
- reach urgent help in one tap.

It keeps a record and gives no medical advice. Its identity is a candlelit nursery at 3 a.m.

Priorities: **P0** is required for submission; **P1** is strongly wanted; **P2** is only for when the run is ahead of schedule.

## Glossary

- **Witching_Hour**: this App.
- **Vigil_Core**, **Event**, **Rule**, **Alert**, **Citation**, **Medicine_Plan**, **Dose_Guard**, **Handoff_Summary**, **Demo_Watch**: as defined in the `vigil-skeleton` spec.
- **Baby**: the Watch in this App.
- **Feed**: a breast feed (left, right, or both) or a bottle feed.
- **Ghost_Timer**: the home-screen timer showing the time since the last feed.
- **Get_Help_Now**: the screen with a cited list of urgent symptoms in babies and how to get urgent help.
- **Changing_Of_The_Guard**: this App's Handoff_Summary flow.

## Requirements

### Requirement 1: Two-tap logging

**Priority:** P0

**User Story:** As a parent holding a baby in the dark, I want to log a feed, diaper, sleep, or dose in two taps without typing, so that logging never fully wakes me or the baby.

#### Acceptance Criteria

1. THE Witching_Hour SHALL let a caregiver log each of these from the home screen in at most two taps:
   - a breast feed (left, right, or both);
   - a bottle feed;
   - a diaper (wet, dirty, or both);
   - sleep start and end;
   - a crying episode start and end;
   - a temperature reading;
   - a medicine dose.
2. WHEN a caregiver starts a breast feed, THE Witching_Hour SHALL show which side was used last, and SHALL start a running timer that one tap can stop or switch to the other side.
3. WHERE a caregiver enters a bottle amount, THE Witching_Hour SHALL record the caregiver's number and unit only, and SHALL NOT show targets or norms.
4. WHEN logging, THE Witching_Hour SHALL offer quick backdating offsets (for example 5, 15, or 30 minutes ago) and an exact time picker.
5. THE Witching_Hour SHALL allow an optional free-text note, and SHALL never require typing for any other log.

### Requirement 2: Ghost timer

**Priority:** P0

**User Story:** As a parent at 3 a.m., I want to see at a glance how long it has been since the last feed, diaper, and sleep, so that I don't have to remember or calculate.

#### Acceptance Criteria

1. THE Witching_Hour home screen SHALL show the time since the last feed as its largest element, together with the time since the last diaper and the current or last sleep.
2. WHILE the time since the last feed grows, THE Witching_Hour SHALL make the ghost gradually more present, as a purely visual cue.
3. THE ghost and timers SHALL NOT use warning colors or imply a threshold unless a cited Rule defines one.
4. WHEN a caregiver taps a timer, THE Witching_Hour SHALL show the exact time, the caregiver who logged it, and the side or type.

### Requirement 3: Medicine guard

**Priority:** P0

**User Story:** As one of two exhausted caregivers, I want the app to know if my partner already gave the medicine, so that our baby never gets a double dose.

#### Acceptance Criteria

1. THE Witching_Hour SHALL let a caregiver create Medicine_Plans through the Vigil_Core Dose_Guard, with the interval and daily maximum copied from the prescription or label. While a plan is being created, it SHALL show "Check with your doctor or pharmacist".
2. WHEN a dose is attempted before the next allowed time, THE Witching_Hour SHALL block it by default and say, in plain words, who gave the last dose, when, and when the next dose is allowed.
3. THE Witching_Hour home screen SHALL show each Medicine_Plan's next allowed time.
4. THE Witching_Hour SHALL NOT include a drug list, dose amounts, or any weight-based or age-based calculation.

### Requirement 4: Changing of the guard

**Priority:** P0 (criteria 1, 2, 4); P1 (criterion 3)

**User Story:** As the caregiver handing over at 3 a.m., I want a twelve-line summary, so that my partner can take over without waking me with questions.

#### Acceptance Criteria

1. WHEN a caregiver starts Changing_Of_The_Guard, THE Witching_Hour SHALL produce a Handoff_Summary of at most 12 lines. Since the last handoff, it SHALL cover:
   - feeds: count, last time, last side;
   - diapers: wet and dirty counts;
   - total sleep;
   - medicines: last given, next allowed;
   - open Alerts;
   - notes.
2. THE summary SHALL never omit an unresolved Alert, even if that makes it longer than 12 lines.
3. THE Witching_Hour SHALL let the caregiver show the summary on screen, share it, or send the night's log to the partner's phone through the Vigil_Core transfer.
4. WHEN the handoff is confirmed, THE Witching_Hour SHALL record it and restart the "since last handoff" period.

### Requirement 5: Get help now

**Priority:** P0

**User Story:** As a frightened parent, I want urgent-symptom guidance one tap away, so that I know when to call for help.

#### Acceptance Criteria

1. THE Witching_Hour SHALL show a Get_Help_Now control on every screen.
2. WHEN Get_Help_Now opens, THE Witching_Hour SHALL show, offline, a verbatim and cited list of urgent symptoms in babies from an official health source, and how to get urgent help.
3. THE Witching_Hour SHALL show an emergency call button only for numbers verified on an official source. Otherwise it SHALL show "Call your local emergency number".

### Requirement 6: Crying curve and coping

**Priority:** P1

**User Story:** As a parent in week six of a crying baby, I want to see the crying trend and what is typical, and to get support when I am at my limit.

#### Acceptance Criteria

1. THE Witching_Hour SHALL chart logged crying minutes per day for the last 7 days.
2. WHERE the Baby's birth date is set, THE Witching_Hour SHALL show the Baby's age in weeks next to the cited statement about when crying commonly peaks, without judging how much this Baby cries.
3. THE Witching_Hour SHALL offer a "Need a break?" card with verbatim, cited coping guidance from an official source. It SHALL include, where the source supports it, that it is OK to put the Baby down somewhere safe and step away for a few minutes, and that a baby must never be shaken.
4. THE crying chart and the coping card SHALL each link to Get_Help_Now.

### Requirement 7: Young-baby fever rule

**Priority:** P1

**User Story:** As a parent of a baby under 3 months, I want to be told at once when a logged temperature needs urgent medical advice.

#### Acceptance Criteria

1. WHERE the Baby's birth date is set and the Baby is younger than the cited age limit, WHEN a logged temperature meets or exceeds the cited threshold, THE Witching_Hour SHALL open an urgent Alert linking to Get_Help_Now.
2. THE fever Rule SHALL ship only with a verified Citation (candidates: NICE NG143, NHS). Otherwise it SHALL be disabled.
3. THE Witching_Hour SHALL record the temperature unit and measuring method chosen by the caregiver, and SHALL NOT interpret readings below the threshold.

### Requirement 8: Wet-diaper tally

**Priority:** P1

**User Story:** As a parent, I want to know whether my baby has had enough wet diapers today, judged against what a health service says.

#### Acceptance Criteria

1. THE Witching_Hour SHALL show wet and dirty diaper counts for the last 24 hours.
2. WHERE a verified source gives a minimum number of wet diapers for the Baby's age, THE Witching_Hour SHALL show today's count against that cited figure.
3. WHEN the log covers a full 24 hours and fewer wet diapers than the cited minimum were logged in it, THE Witching_Hour SHALL open a due Alert with the source's advice text.

### Requirement 9: Candlelit identity

**Priority:** P0

**User Story:** As a parent at night, I want a screen that doesn't glare, and that feels calm rather than clinical.

#### Acceptance Criteria

1. THE Witching_Hour SHALL use the candlelit identity in the design-language steering, clearly distinct from Dengue Vigil.
2. THE Witching_Hour SHALL be silent by default, and SHALL confirm actions only with a gentle vibration where supported.
3. THE Witching_Hour SHALL make no claim that its colors or light help babies sleep.

### Requirement 10: Safety framing

**Priority:** P0

**User Story:** As a parent, I want to know what this app is and is not, so that I never mistake it for medical advice.

#### Acceptance Criteria

1. WHEN first opened, and in About, THE Witching_Hour SHALL state:
   - what it does;
   - what it does not do (no medical advice, no diagnosis, no dosing);
   - "If in doubt, seek care now."
2. THE Witching_Hour SHALL NOT provide feeding schedules, sleep training, or feeding or sleep targets.

### Requirement 11: Demo scenario "Week six, 3 a.m."

**Priority:** P0

**User Story:** As a judge or a demo recorder, I want a realistic night I can open from a link and step through, so that the app's value is clear in under a minute.

#### Acceptance Criteria

1. THE Witching_Hour SHALL include a demo scenario with a 6-week-old Baby and two caregivers, covering about 22:00 to 05:00. It SHALL include alternating feeds, diapers, a crying episode, and one Medicine_Plan.
2. THE scenario's medicine SHALL use a generic placeholder name and demo parameters, clearly labeled as demo data and not as dosing guidance.
3. THE scenario SHALL include a moment where the second caregiver tries a dose too early and is blocked with who gave the last dose, and when.
4. THE scenario SHALL include a Changing_Of_The_Guard handoff at about 03:00.
5. THE Witching_Hour SHALL provide a link for each scripted moment, for use by the demo kit.

## Kiro review log

Kiro appends one row per meaningful refinement: `date time (Asia/Dhaka) | requirement ids | change | why | impact on design or tasks`.
