# Requirements Document

> **Draft input.** Written outside Kiro on 2026-12-03 (Asia/Dhaka) as a starting point; see `docs/PROVENANCE.md`. Kiro: analyze these requirements for ambiguity, conflicts, gaps, and testability, then refine them, logging each meaningful change in the "Kiro review log" at the end. After that, generate `design.md` (with correctness properties) and `tasks.md`. These requirements say what must be true, not how to build it.

## Introduction

Dengue_Vigil is the Vigil Kit app for families in Bangladesh watching a person with dengue at home, after a doctor has diagnosed or suspected it. It is built only on Vigil_Core (see the `vigil-skeleton` spec).

Most dengue deaths in Bangladesh follow late arrival at hospital. The danger rises around the time the fever breaks, which feels like recovery. Dengue_Vigil turns WHO warning signs into a watch that families can keep at night, in Bangla first, and gets them to hospital in time with a clinic card in hand.

It keeps a record; it never diagnoses. It has its own visual identity, clearly different from Witching Hour.

Priorities: **P0** is required for submission; **P1** is strongly wanted; **P2** is only for when the run is ahead of schedule.

## Glossary

- **Dengue_Vigil**: this App.
- **Vigil_Core**, **Event**, **Rule**, **Alert**, **Citation**, **Medicine_Plan**, **Dose_Guard**, **Demo_Watch**: as defined in the `vigil-skeleton` spec.
- **Patient**: the Watch in this App; a child or an adult.
- **Illness_Day**: day of illness, where the date the fever started is day 1.
- **Defervescence**: the fever coming down, as defined by the cited WHO source.
- **Critical_Watch**: the period after Defervescence, shown with the cited typical duration of plasma leakage (candidate quote: "typically lasts between 24 and 48 hours").
- **Warning_Sign_Check**: a checklist of the cited WHO warning signs.
- **Go_Now**: the "Go to hospital now" screen.
- **Clinic_Card**: a bilingual summary for clinicians.

## Requirements

### Requirement 1: Patient setup

**Priority:** P0

**User Story:** As a family caregiver, I want to set up a watch in under a minute, in Bangla, so that I can start right away.

#### Acceptance Criteria

1. WHEN a caregiver creates a Patient, THE Dengue_Vigil SHALL ask for a name or nickname, an age group (child or adult), and the date the fever started (time optional), with no default fever date.
2. THE Dengue_Vigil SHALL state during setup that it is for use after a doctor has diagnosed or suspected dengue, and that it does not diagnose.
3. THE Dengue_Vigil SHALL NOT ask for weight or any other input that could be used for dosing.

### Requirement 2: Illness-day timeline

**Priority:** P0

**User Story:** As a caregiver, I want to know which day of the illness it is and when danger typically rises, so that I watch hardest at the right time.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL show the current Illness_Day.
2. THE Dengue_Vigil SHALL show the typical course of the illness (febrile, critical, and recovery phases) in cited wording, labeled "typical; every person is different".
3. WHILE the Illness_Day falls within the cited typical window for the critical phase, THE Dengue_Vigil SHALL show a heightened-watch banner that quotes the source.

### Requirement 3: The fever breaks

**Priority:** P0

**User Story:** As a caregiver, I want the app to tell me that the fever coming down is when to watch most closely, because it feels like recovery but it is when danger rises.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL let a caregiver log temperatures (value, unit, time) and SHALL show the trend.
2. WHEN the logged temperatures meet the cited WHO definition of Defervescence after a fever, or the caregiver taps "The fever has come down", THE Dengue_Vigil SHALL open the Critical_Watch.
3. WHILE the Critical_Watch is open, THE Dengue_Vigil SHALL:
   - show a countdown over the cited typical window, labeled "typical window, not a safe-after time";
   - prompt a Warning_Sign_Check at an interval the caregiver chooses.
4. WHEN the countdown ends, THE Dengue_Vigil SHALL tell the caregiver to keep watching for warning signs until a clinician confirms recovery. It SHALL NOT state or imply that the Patient is safe.
5. IF the fever returns during the Critical_Watch, THEN THE Dengue_Vigil SHALL keep the Critical_Watch open and record the new readings.

### Requirement 4: Warning-sign check

**Priority:** P0

**User Story:** As a frightened caregiver at night, I want a short list of the signs that mean "go now", so that I don't have to judge alone.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL provide a Warning_Sign_Check listing the cited WHO warning signs verbatim, reachable in one tap from every screen.
2. WHEN any item is answered "yes", THE Dengue_Vigil SHALL open an urgent Alert and show Go_Now immediately.
3. THE Dengue_Vigil SHALL record each check with its time, answers, and caregiver.

### Requirement 5: Urine timer

**Priority:** P0

**User Story:** As a caregiver, I want to know how long it has been since the patient last passed urine, because a long gap is a WHO warning sign.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL let a caregiver log "urine passed" in one tap, and SHALL show the time since the last logged urine.
2. WHEN the time since the last logged urine reaches the earliest bound of the cited warning sign (candidate: "reduced or absent urine output for 4–6 hours", giving 4 hours), THE Dengue_Vigil SHALL open an urgent Alert.
3. THE urine timer SHALL start only after the first urine log for the Patient.
4. THE urgent Alert SHALL offer a one-tap "Urine was passed, log it" action that records a missed event with its time.

### Requirement 6: Vomiting

**Priority:** P0

**User Story:** As a caregiver, I want vomiting counted for me, because repeated vomiting and blood are WHO warning signs.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL let a caregiver log vomiting in one tap, with an optional "blood seen" flag.
2. WHEN the number of vomiting events in any rolling 24 hours exceeds the cited limit (candidate: "vomiting more than 3 times a day"), THE Dengue_Vigil SHALL open an urgent Alert citing that warning sign.
3. WHEN a vomiting event with blood is logged, THE Dengue_Vigil SHALL open an urgent Alert immediately, citing the WHO bleeding warning sign.

### Requirement 7: Medicines and what to avoid

**Priority:** P0

**User Story:** As a caregiver giving fever medicine on a schedule shared with relatives, I want to avoid double doses and the medicines WHO says to avoid in dengue.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL use the Vigil_Core Dose_Guard for caregiver-entered Medicine_Plans.
2. WHEN a Medicine_Plan is created, and on the Clinic_Card, THE Dengue_Vigil SHALL show the cited WHO advice on medicines to avoid in dengue, verbatim and without any dose information.
3. THE Dengue_Vigil SHALL NOT suggest any medicine, dose, or interval.

### Requirement 8: Fluids

**Priority:** P1

**User Story:** As a caregiver, I want to tally drinks easily, so that I can tell the doctor how much the patient drank.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL let a caregiver log drinks in cups or glasses with one tap.
2. WHERE a verified source gives fluid guidance for home care, THE Dengue_Vigil SHALL show it verbatim and SHALL NOT compute personal targets.

### Requirement 9: Go to hospital now

**Priority:** P0

**User Story:** As a caregiver who sees a warning sign at night, I want one button that tells me to go and gives the hospital everything it needs.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL show a Go_Now control on every screen.
2. WHEN Go_Now opens, THE Dengue_Vigil SHALL:
   - list the reasons (open urgent Alerts and "yes" answers);
   - show the Clinic_Card;
   - show call buttons for verified emergency numbers, or "Call your local emergency number".
3. Go_Now SHALL work offline and open within 1 second.
4. Go_Now SHALL tell the caregiver to bring the phone to show the Clinic_Card at the hospital.

### Requirement 10: Clinic card

**Priority:** P0

**User Story:** As a caregiver arriving at a crowded hospital, I want to hand over the facts in Bangla and English, so that the doctor can act fast.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL produce a Clinic_Card in Bangla and English with:
   - the Patient's name or nickname and age group;
   - the fever-start date and Illness_Day;
   - the temperature trend and the Critical_Watch start time;
   - the last urine time and the longest gap in the last 24 hours;
   - the vomiting count in the last 24 hours, and any blood;
   - warning-sign answers with their times;
   - medicines given, with times and any overrides;
   - lab results, if entered.
2. THE Clinic_Card SHALL show an "as of" time, and SHALL be shareable, printable, and readable offline.
3. THE Clinic_Card SHALL contain no interpretation, diagnosis, or risk statement.

### Requirement 11: Lab results

**Priority:** P2

**User Story:** As a caregiver with lab reports, I want to record the numbers so that the trend is in one place for the doctor.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL let a caregiver enter platelet count and haematocrit from lab reports, with dates, and SHALL show their trend.
2. THE Dengue_Vigil SHALL NOT interpret lab values or display thresholds, except as verbatim cited text.

### Requirement 12: Family overview

**Priority:** P1

**User Story:** As a family with several sick members in an outbreak, I want one overview, so that nobody's warning sign is missed.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL support several Patients and show an overview of each Patient's Illness_Day, Critical_Watch status, and most severe open Alert.
2. WHILE any Patient has an open urgent Alert, THE overview SHALL list that Patient first.

### Requirement 13: Bangla first

**Priority:** P0

**User Story:** As a Bangla-speaking caregiver, I want the app in my language by default, with clinical words I can trust.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL default to Bangla, with English available at any time.
2. THE Dengue_Vigil SHALL use official Bangla wording (from DGHS or WHO) for clinical strings where it exists, and SHALL mark every other Bangla clinical string as a draft until it is reviewed.
3. WHILE any displayed clinical string is a draft, THE Dengue_Vigil SHALL show a small "translation pending review" notice.
4. THE Dengue_Vigil SHALL offer Bangla or Western digits.

### Requirement 14: Visual identity

**Priority:** P0

**User Story:** As a caregiver awake all night with a sick relative, I want a screen I can read in any light that feels steady rather than alarming until it must alarm.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL use the fever-watch identity in the design-language steering, clearly distinct from Witching Hour.
2. THE Dengue_Vigil SHALL be readable in daylight and at night, with red reserved for urgent states.

### Requirement 15: Safety framing

**Priority:** P0

**User Story:** As a caregiver, I want to know exactly what this app can and cannot tell me.

#### Acceptance Criteria

1. WHEN first opened, and in About, THE Dengue_Vigil SHALL state what it does and does not do, and "If in doubt, go to hospital now."
2. THE Dengue_Vigil SHALL never infer dengue, severity, or recovery, and SHALL show no risk scores.

### Requirement 16: Demo scenario "Day 4: the fever breaks"

**Priority:** P0

**User Story:** As a judge or a demo recorder, I want to see the moment the fever breaks and the watch begins, from a link, in under a minute.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL include a demo scenario in which a Patient's fever runs from day 1 to day 3 and breaks on day 4, opening the Critical_Watch.
2. THE scenario SHALL then reach a 4-hour urine gap and a fourth vomit within 24 hours, each opening an urgent Alert, and SHALL end at Go_Now with the bilingual Clinic_Card.
3. THE Dengue_Vigil SHALL provide a link for each scripted moment, for use by the demo kit.

## Kiro review log

Kiro appends one row per meaningful refinement: `date time (Asia/Dhaka) | requirement ids | change | why | impact on design or tasks`.
