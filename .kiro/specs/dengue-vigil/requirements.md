# Requirements Document

> Provenance: first draft written outside Kiro on 2026-12-03 (Asia/Dhaka), see `docs/PROVENANCE.md`. Kiro refined it at G1 (task G1-DV). Every change is in the "Kiro review log" at the end.

## Introduction

Dengue_Vigil is the Vigil Kit app for families in Bangladesh watching a person with dengue at home, after a doctor has diagnosed or suspected it. It is built only on Vigil_Core (see the `vigil-skeleton` spec).

Most dengue deaths in Bangladesh follow late arrival at hospital. Danger rises around the time the fever breaks, which feels like recovery. Dengue_Vigil turns cited warning signs into a night watch that families can keep in Bangla first, and gets them to hospital with a clinic card in hand.

It keeps a record; it never diagnoses. It has its own visual identity, clearly different from Witching Hour.

Priorities: **P0** is required for submission; **P1** is strongly wanted; **P2** only if the run is ahead.

## Clinical shipping rule (applies to every requirement)

A rule, banner, quote, number or phone number ships **enabled** only if its quote has `verified: true` in `docs/clinical/quotes.json` at build time. Otherwise it is **DISABLED-until-verified** and the app falls back as stated in R17. The state of each quote at G1 is in the table below and in `design.md` section 6.

| Quote | Used for | State at G1 |
|---|---|---|
| Q-001 (CDC) critical phase begins at defervescence, typically lasts 24-48 hours | Critical_Watch window | verified, enabled |
| Q-002 (CDC) warning signs usually occur in late febrile phase around defervescence | Critical_Watch explanation | verified, enabled |
| Q-003 (WHO) people with these severe symptoms should seek care immediately | Go_Now text, generic fallback | verified, enabled |
| Q-004 (WHO) watch for severe symptoms and contact your doctor as soon as possible | watch text | verified, enabled |
| Q-005 (WHO) temperature will decrease; this does not mean the person is necessarily recovering | fever-breaks screen | verified, enabled |
| Q-006 (WHO) critical phase takes place around 3-7 days after the first sign of illness | Illness_Day banner | verified, enabled |
| Q-007 (CDC) persistent vomiting: 3 or more episodes in 1 hr. or 4 or more in 6 hrs. | vomiting rules | verified, enabled |
| Q-008 (CDC) return immediately to medical care if warning signs appear | generic fallback | verified, enabled |
| Q-009 (CDC) critical phase typically occurs 3-8 days after fever onset | not used (WHO Q-006 is shown) | verified, unused |
| Q-017 urine output 4-6 hours | urine alert | **unverified: DISABLED** |
| Q-018 vomiting more than 3 times a day | not used (Q-007 replaces it) | **unverified: not used** |
| Q-019 leakage 24-48 h (WHO) | not used (Q-001 gives it) | unverified, unused |
| Q-020 WHO defervescence definition, medicines to avoid, home-care card | automatic fever-breaks detection, medicines-to-avoid text | **unverified: DISABLED** |
| Q-021 DGHS guideline and official Bangla wording | official Bangla | **unverified: all Bangla clinical text is DRAFT** |
| Q-022 health line 16263 | call button | **unverified: DISABLED** |
| Q-023 emergency number 999 | call button | **unverified: DISABLED, show "Call your local emergency number"** |
| Warning-sign list items (WHO fact sheet S-001, severe symptoms list) | Warning_Sign_Check items | **no item-level quote id yet. Items stay DISABLED until the clinical lane adds one verified quote per item (task DV-02).** Q-007 covers "persistent vomiting" only |

## Glossary

- **Dengue_Vigil**: this App.
- **Vigil_Core**, **Event**, **Rule**, **Alert**, **Citation**, **Medicine_Plan**, **Dose_Guard**, **Demo_Watch**, **Handoff_Summary**: as defined in the `vigil-skeleton` spec.
- **Patient**: the Watch in this App; a child or an adult.
- **Illness_Day**: day of illness. The fever start instant is the start of day 1. Day n runs from start + (n-1) x 24 h to start + n x 24 h. This uses elapsed time only, never the display time zone.
- **Fever_Break**: the moment the caregiver taps "The fever has come down". Automatic detection from temperatures is DISABLED-until-verified (Q-020).
- **Critical_Watch**: the period that starts at a Fever_Break. It shows the cited typical duration (Q-001) and never ends in "safe".
- **Warning_Sign_Check**: a checklist of cited warning signs. Each item carries its own verified quote.
- **Go_Now**: the "Go to hospital now" screen.
- **Clinic_Card**: a bilingual (Bangla and English) record summary for clinicians. It holds records, never interpretation.
- **Degraded_Mode**: the safe fallback when a rule or quote is disabled (see R17).

## Requirements

### Requirement 1: Patient setup

**Priority:** P0

**User Story:** As a family caregiver, I want to set up a watch in under a minute, in Bangla, so that I can start right away.

#### Acceptance Criteria

1. WHEN a caregiver creates a Patient, THE Dengue_Vigil SHALL ask for a name or nickname, an age group (child or adult), and the date the fever started (time optional, default start of that day on this device), with no default fever date.
2. THE Dengue_Vigil SHALL state during setup that it is for use after a doctor has diagnosed or suspected dengue, and that it does not diagnose.
3. THE Dengue_Vigil SHALL NOT ask for weight or any other input that could be used for dosing.
4. IF the fever date is in the future (beyond the core clock-skew allowance), THEN THE Dengue_Vigil SHALL refuse it and keep the other entered fields.
5. THE setup journey (open, create Patient, see the home screen) SHALL need at most 6 taps and no typing beyond the name.
6. THE fever start SHALL be stored as an Event, so it syncs and can be corrected by a void and a new Event.

### Requirement 2: Illness-day timeline

**Priority:** P0

**User Story:** As a caregiver, I want to know which day of the illness it is and when danger typically rises, so that I watch hardest at the right time.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL show the current Illness_Day as a number, derived only from the fever start and the clock.
2. THE Dengue_Vigil SHALL show a timeline of days with the current day marked and the typical-danger days marked with a label and a shape, not color alone.
3. WHILE the elapsed time since fever start is within the cited window (Q-006, around 3 to 7 days after the first sign, using the earliest bound: from Illness_Day 3 to the end of Illness_Day 7), THE Dengue_Vigil SHALL show a heightened-watch banner that quotes the source and is labeled "typical; every person is different". The banner is an information banner, never an urgent Alert.
4. THE timeline SHALL NOT claim that days outside the window are safe. Outside the window the banner is absent and no reassuring text appears.
5. WHERE Q-006 is unverified at build time, THE Dengue_Vigil SHALL hide the banner and the marked days, and SHALL still show the Illness_Day number.

### Requirement 3: The fever breaks

**Priority:** P0

**User Story:** As a caregiver, I want the app to tell me that the fever coming down is when to watch most closely, because it feels like recovery but it is when danger rises.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL let a caregiver log temperatures (value, unit C or F, time) with one tap per digit group and no free text, and SHALL show the trend as a plain list and line.
2. WHEN the caregiver taps "The fever has come down" and confirms, THE Dengue_Vigil SHALL log a Fever_Break and open the Critical_Watch. Automatic opening from logged temperatures is DISABLED-until-verified (Q-020). WHILE it is disabled, the temperature screen SHALL NOT suggest that the fever has broken.
3. WHEN the Critical_Watch opens, THE Dengue_Vigil SHALL show Q-005 and Q-002 verbatim with sources, then prompt a first Warning_Sign_Check.
4. WHILE the Critical_Watch is open, THE Dengue_Vigil SHALL:
   - show the time since the Fever_Break, with markers at 24 hours and 48 hours labeled "typical window (source), not a safe-after time" (Q-001);
   - prompt a Warning_Sign_Check at an interval the caregiver chooses, with no default and no suggested value;
   - show the "if in doubt, go to hospital now" line.
5. WHEN 48 hours have passed since the Fever_Break, THE Dengue_Vigil SHALL tell the caregiver to keep watching for warning signs until a clinician confirms recovery, and SHALL keep the Critical_Watch visible and the check prompts running. It SHALL NOT state or imply that the Patient is safe, and the Critical_Watch SHALL NOT close by itself.
6. IF the fever returns during the Critical_Watch, THEN THE Dengue_Vigil SHALL keep the Critical_Watch open and record the new readings.
7. WHERE a caregiver logged a Fever_Break by mistake, THE Dengue_Vigil SHALL let them void it (core undo). Voiding is the only way the Critical_Watch closes.
8. WHERE Q-001 is unverified at build time, THE Dengue_Vigil SHALL show the time since the Fever_Break without the 24 h and 48 h markers, and with Q-004 as the quote.

### Requirement 4: Warning-sign check

**Priority:** P0

**User Story:** As a frightened caregiver at night, I want a short list of the signs that mean "go now", so that I don't have to judge alone.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL provide a Warning_Sign_Check listing only warning signs that have a verified verbatim quote, reachable in one tap from every screen.
2. EACH item SHALL be answered "yes", "no" or "not sure". WHEN any item is answered "yes" or "not sure", THE Dengue_Vigil SHALL open an urgent Alert and show Go_Now immediately.
3. THE Dengue_Vigil SHALL record each check with its time, answers, and caregiver, and SHALL show the last check time on the home screen.
4. THE Warning_Sign_Check SHALL always end with a generic prompt citing Q-003 and Q-008: "If any warning sign appears, seek care now." It SHALL NOT say that all "no" answers mean the Patient is well.
5. WHILE the list of verified items is empty or short, THE Warning_Sign_Check SHALL still be offered (Degraded_Mode, R17.2) with the verified items plus one item "Something else worries me", whose "yes" opens Go_Now citing Q-003.
6. EACH item's text SHALL be shown in the source language of its quote, with its Bangla draft or official Bangla beside it, per R13.

### Requirement 5: Urine timer

**Priority:** P0

**User Story:** As a caregiver, I want to know how long it has been since the patient last passed urine, because a long gap is a WHO warning sign.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL let a caregiver log "urine passed" in one tap, and SHALL show the time since the last logged urine.
2. WHEN Q-017 is verified and the time since the last logged urine reaches the earliest bound of the cited warning sign (candidate "reduced or absent urine output for 4-6 hours", giving 4 hours), THE Dengue_Vigil SHALL open an urgent Alert.
3. WHILE Q-017 is unverified (the state at G1), THE urine alert rule SHALL be DISABLED. The timer and the Clinic_Card line still show the elapsed time with the label "record only, no alert". No hour number appears in any alert, in copy or in code.
4. THE urine timer SHALL start only after the first urine log for the Patient.
5. THE urgent Alert, when enabled, SHALL offer a one-tap "Urine was passed, log it" action that records the urine event with its time (backdated allowed).
6. THE Dengue_Vigil SHALL NOT treat a missing first urine log as a warning.

### Requirement 6: Vomiting

**Priority:** P0

**User Story:** As a caregiver, I want vomiting counted for me, because repeated vomiting and blood are warning signs.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL let a caregiver log vomiting in one tap, with an optional "blood seen" flag.
2. WHEN the number of vomiting events reaches 3 within a rolling 1 hour, or 4 within a rolling 6 hours (Q-007, "Persistent vomiting", verified), THE Dengue_Vigil SHALL open an urgent Alert citing Q-007. Two rules implement the two bounds; either one fires the Alert. The earlier draft wording "more than 3 times a day" (Q-018) is dropped because it is unverified and later than Q-007.
3. WHEN a vomiting event with the blood flag is logged, THE Dengue_Vigil SHALL show Go_Now with the line from Q-003 and Q-008, and SHALL record the flag on the Clinic_Card. A blood-specific Alert is DISABLED-until-verified (no verified blood quote at G1), so the Go_Now reason reads "You logged blood. Seek care now." without naming a diagnosis.
4. THE vomiting count shown to the caregiver SHALL show the counts for the last 1 hour and the last 6 hours, and the last vomit time.

### Requirement 7: Medicines and what to avoid

**Priority:** P0

**User Story:** As a caregiver giving fever medicine on a schedule shared with relatives, I want to avoid double doses.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL use the Vigil_Core Dose_Guard for caregiver-entered Medicine_Plans, with the interval and the maximum doses labeled "from your prescription/label" and with no defaults.
2. WHERE the cited WHO advice on medicines to avoid in dengue is verified (Q-020), THE Dengue_Vigil SHALL show it verbatim at Medicine_Plan creation and on the Clinic_Card, without any dose information. WHILE Q-020 is unverified (the state at G1), THE Dengue_Vigil SHALL show no such advice and SHALL show the line "Ask your doctor or pharmacist which medicines are safe for this illness." only if that line is itself verified with a source. Until then the Medicine_Plan screen shows only the caregiver-entered plan and the guard. (Decision: see design section 6, the line stays disabled.)
3. THE Dengue_Vigil SHALL NOT suggest any medicine, dose, interval, or preset name, and SHALL NOT contain "mg", "mL", or a dose field.

### Requirement 8: Fluids

**Priority:** P1

**User Story:** As a caregiver, I want to tally drinks easily, so that I can tell the doctor how much the patient drank.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL let a caregiver log drinks in cups or glasses with one tap, and SHALL show the count for the last 24 hours.
2. WHERE a verified source gives fluid guidance for home care, THE Dengue_Vigil SHALL show it verbatim and SHALL NOT compute personal targets. At G1 no such quote is verified, so none is shown.
3. THE Clinic_Card SHALL include the count of drinks in the last 24 hours with the label "caregiver tally".

### Requirement 9: Go to hospital now

**Priority:** P0

**User Story:** As a caregiver who sees a warning sign at night, I want one button that tells me to go and gives the hospital everything it needs.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL show a Go_Now control on every screen, in the bottom 40% of a 360 x 640 screen, at least 56 x 56 CSS px.
2. WHEN Go_Now opens, THE Dengue_Vigil SHALL:
   - list the reasons (every open urgent Alert and every "yes" or "not sure" answer in the latest check, and a blood flag in the last 24 hours);
   - show the Clinic_Card;
   - show call buttons for emergency numbers that are verified on an official government source, otherwise the text "Call your local emergency number" with no number.
3. WHILE Q-022 and Q-023 are unverified (the state at G1), THE Dengue_Vigil SHALL show "Call your local emergency number" only and no digits.
4. Go_Now SHALL work offline, open within 1 second, and open with no reason list when no alert is open. In that case it SHALL say "Go to hospital now if you are worried" and cite Q-003 and Q-008.
5. Go_Now SHALL tell the caregiver to bring the phone to show the Clinic_Card at the hospital, and SHALL NOT name any hospital, distance, or travel time.
6. THE "Go to hospital now" label SHALL appear in the language in use, with the other language shown below it in smaller text.

### Requirement 10: Clinic card

**Priority:** P0

**User Story:** As a caregiver arriving at a crowded hospital, I want to hand over the facts in Bangla and English, so that the doctor can act fast.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL produce a Clinic_Card in Bangla and English with:
   - the Patient's name or nickname and age group;
   - the fever-start date and Illness_Day;
   - the temperature list and the Critical_Watch start time;
   - the last urine time and the longest gap between urine logs in the last 24 hours;
   - the vomiting count in the last 24 hours, the last 6 hours, and any blood flag;
   - warning-sign answers with their times;
   - medicines given, with times and any overrides, and the plan as entered;
   - drink tally (P1) and lab results (P2), if entered.
2. THE Clinic_Card SHALL show an "as of" time, and SHALL be shareable as text, printable, and readable offline.
3. THE Clinic_Card SHALL contain no interpretation, diagnosis, or risk statement. Every line is a recorded fact with its time.
4. WHILE any Bangla string on the card is a draft, THE card SHALL show "translation pending review" on the Bangla side, and the English side SHALL stay complete and authoritative.
5. THE Clinic_Card SHALL include every Alert that is open or acknowledged, with its quote and source.

### Requirement 11: Lab results

**Priority:** P2

**User Story:** As a caregiver with lab reports, I want to record the numbers so that the trend is in one place for the doctor.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL let a caregiver enter platelet count and haematocrit from lab reports, with dates, and SHALL show their trend as a list.
2. THE Dengue_Vigil SHALL NOT interpret lab values or display thresholds, except as verbatim verified cited text. At G1 none is verified.

### Requirement 12: Family overview

**Priority:** P1

**User Story:** As a family with several sick members in an outbreak, I want one overview, so that nobody's warning sign is missed.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL support several Patients and show an overview of each Patient's Illness_Day, Critical_Watch status, and most severe open Alert.
2. WHILE any Patient has an open urgent Alert, THE overview SHALL list that Patient first, and within that group the oldest open Alert first.
3. THE Go_Now control SHALL open for the Patient on screen. From the overview it SHALL open a picker with the urgent Patients first.
4. THE overview SHALL NOT rank Patients by any score.

### Requirement 13: Bangla first

**Priority:** P0

**User Story:** As a Bangla-speaking caregiver, I want the app in my language by default, with clinical words I can trust.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL default to Bangla, with English available at any time from every screen, and SHALL keep the choice.
2. THE Dengue_Vigil SHALL use official Bangla wording (from DGHS or WHO) for clinical strings where it exists and is verified. Every other Bangla clinical string SHALL carry status `draft` in the catalog until Koushik reviews it. At G1 all Bangla clinical strings are drafts (`docs/clinical/BANGLA-DRAFT.md`).
3. WHILE any displayed clinical string is a draft, THE Dengue_Vigil SHALL show a small "translation pending review" notice on that screen, in Bangla and English.
4. THE Dengue_Vigil SHALL offer Bangla or Western digits, with Bangla digits as the default in Bangla.
5. THE Bangla and English catalogs SHALL have the same keys. A missing key fails the build.
6. THE Dengue_Vigil SHALL render Bangla text with a bundled font (no remote fonts) that shows conjuncts correctly on Android Chrome and iOS Safari, within the 200 KB gz JavaScript cap (the font file is not JavaScript).
7. Verbatim quotes SHALL stay in the source language. Beside each quote the app SHALL show its Bangla draft clearly marked.

### Requirement 14: Visual identity

**Priority:** P0

**User Story:** As a caregiver awake all night with a sick relative, I want a screen I can read in any light that feels steady rather than alarming until it must alarm.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL use the fever-watch identity in the design-language steering: the UI v2 tokens in DV-REVISION.md and Bati, a clay prodip (it replaces the hourglass); red only for urgent Alerts, Go_Now and the small hospital icon beside the 'If in doubt, go to hospital now' line. It SHALL differ from Witching Hour in palette, typeface, icons, motion and metaphor.
2. THE Dengue_Vigil SHALL provide a day theme and a night theme. Both meet WCAG 2.2 AA text contrast, and the night theme has no pure white and no large bright fills.
3. THE Critical_Watch motif SHALL show elapsed time (the elapsed number and the timeline) and SHALL NOT change color at 24 h or 48 h to imply a clinical threshold. The watch ring's arc shows the share of the caregiver's own check interval that has passed since the last completed check.
4. State SHALL never be conveyed by color alone (shape plus label).
5. Motion SHALL stop under reduced motion. Otherwise ambient loops are slow (cycles of 3 s or more) and screen transitions last 150 to 900 ms, per DESIGN-SPEC section 7. Primary touch targets are at least 56 x 56 CSS px.

### Requirement 15: Safety framing

**Priority:** P0

**User Story:** As a caregiver, I want to know exactly what this app can and cannot tell me.

#### Acceptance Criteria

1. WHEN first opened, and in About, THE Dengue_Vigil SHALL state what it does and does not do, and "If in doubt, go to hospital now."
2. THE Dengue_Vigil SHALL never infer dengue, severity, or recovery, and SHALL show no risk scores.
3. THE catalog SHALL contain none of the forbidden words (safe, normal, fine, no need, recovered, improving, likely, unlikely) in clinical keys, in English or Bangla. A copy lint enforces it.
4. THE app SHALL state that alerts are computed when the app is open, and that it does not ring when closed.

### Requirement 16: Demo scenario "Day 4: the fever breaks"

**Priority:** P0

**User Story:** As a judge or a demo recorder, I want to see the moment the fever breaks and the watch begins, from a link, in under a minute.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL include a demo scenario in which a Patient's fever runs from day 1 to day 3 and the caregiver logs the Fever_Break on day 4, opening the Critical_Watch.
2. THE scenario SHALL then show three vomit logs within 1 hour opening an urgent Alert (Q-007), and SHALL end at Go_Now with the bilingual Clinic_Card.
3. WHEN Q-017 is verified, THE scenario SHALL also include a 4-hour gap since the last urine log opening an urgent Alert. WHILE it is unverified, the scenario SHALL show the same moment as "record only" with no alert.
4. THE Dengue_Vigil SHALL provide a link for each scripted moment (`#/demo/<scenarioId>?t=<momentId>`), for use by the demo kit, and a reset.
5. THE demo SHALL run on an in-memory store and SHALL be labeled "Demo" on every screen.
6. THE scenario SHALL be a pure fixture whose outputs are identical on every run.

### Requirement 17: Disabled-until-verified and Degraded_Mode

**Priority:** P0

**User Story:** As the owner of a safety app, I want nothing unverified to reach a caregiver, and I want the app to still send people to care when a quote is missing.

#### Acceptance Criteria

1. THE build SHALL fail if any enabled rule, banner, quote or phone number cites a quote id that is missing from `docs/clinical/quotes.json` or has `verified: false`.
2. WHEN a rule or item is disabled, THE Dengue_Vigil SHALL keep working with the generic fallback: the Warning_Sign_Check (R4.5), Go_Now (R9.4), and the lines "Go to hospital now" and "Call your local emergency number". These cite Q-003 and Q-008 only.
3. THE minimal P0 set (the compression set) SHALL work with only the verified quotes at G1: timeline and Illness_Day, Fever_Break and Critical_Watch, Warning_Sign_Check with verified items plus the generic item, vomiting Alerts (Q-007), urine timer as record only, Go_Now with the Clinic_Card, all in Bangla (draft flagged) and English.
4. WHEN the clinical lane verifies a new quote, THE matching rule SHALL be enabled by changing its data file only (the `enabled` flag and the quote id), with no change to UI code, and its tests SHALL then run.
5. THE About screen SHALL list, for each rule, its quote id, source, and whether it is enabled. "Why am I seeing this?" SHALL show the quote and link for every Alert.

### Requirement 18: Offline, privacy and performance

**Priority:** P0

**User Story:** As a family with patchy data, I want the app to work with no signal and to keep our data on our phone.

#### Acceptance Criteria

1. THE Dengue_Vigil SHALL install to the home screen, work fully offline after the first visit, and make no request after load except to its own assets (skeleton R8, R13).
2. THE Dengue_Vigil SHALL hold all data on the device, with no accounts and no analytics.
3. THE Dengue_Vigil SHALL load at most 200 KB compressed JavaScript and be interactive in under 3 s on the throttled mobile profile.
4. THE Dengue_Vigil SHALL evaluate its rules over 5,000 events in under 100 ms.
5. THE Dengue_Vigil SHALL pass an automated accessibility scan with no serious or critical violation on every P0 screen, in both languages and both themes.

## Kiro review log

Format: `date time (Asia/Dhaka) | requirement ids | change | why | impact on design or tasks`.

2026-12-03 04:10 | all | Added "Clinical shipping rule" table listing every quote with its verified state from `docs/clinical/quotes.json` | Product draft used unverified candidate numbers as facts; steering says no unverified rule ships | Design section 6 has one disabled-until-verified register; tasks DV-02, DV-60 | 
2026-12-03 04:10 | R17 (new) | Added Disabled-until-verified and Degraded_Mode requirement, with the minimal P0 set | Build-system compression set needs a stated safe fallback when quotes are unverified | P-DV-6, P-DV-7, tasks DV-60 to DV-63 |
2026-12-03 04:10 | R5.2, R5.3, R5.6 | Urine alert is DISABLED while Q-017 is unverified; timer stays as record only; no hour number in copy or code | Q-017 unreachable (WHO PDF) per QUOTE-AUDIT | P-DV-5; demo moment degrades (R16.3) |
2026-12-03 04:10 | R6.2 | Replaced "more than 3 times a day" with two verified Q-007 bounds: 3 in 1 h, 4 in 6 h | Q-018 unverified and later than the verified CDC wording; clinical-safety says alert at the bound that fires earliest | Two count rules; P-DV-3; demo uses three vomits in 1 h (R16.2) |
2026-12-03 04:10 | R6.3 | Blood-specific alert disabled-until-verified; blood flag opens Go_Now with Q-003 and Q-008 and goes on the card | No verified blood quote | Go_Now reason list includes blood flag (R9.2) |
2026-12-03 04:10 | R3.2 | Fever_Break is manual only; automatic detection from temperatures disabled | WHO defervescence definition (Q-020) unverified; inventing a temperature drop rule is forbidden | No temperature threshold anywhere in code; P-DV-2 |
2026-12-03 04:10 | R3.4, R3.5 | Critical_Watch shows elapsed time with markers at 24 h and 48 h (Q-001), never closes by itself, ends with "keep watching" text; check interval has no default | Product draft said "countdown" and "when the countdown ends", which risks reading as safe-after | P-DV-2 forbids any terminal safe state |
2026-12-03 04:10 | R2.3, R2.5 | Heightened-watch banner uses WHO Q-006, earliest bound (Illness_Day 3 to end of day 7), info severity only; CDC 3-8 (Q-009) not shown | Findings in SOURCES.md: CDC and WHO differ; WHO is higher in the source hierarchy | Phase rule on fever start |
2026-12-03 04:10 | R4.1, R4.2, R4.5 | Warning_Sign_Check lists only items with their own verified quote; "not sure" counts as "yes"; fallback item "Something else worries me" | Only Q-007 verifies one item; the rest of the WHO list lacks quote ids | Task DV-02 asks the clinical lane for item quotes; P-DV-4 |
2026-12-03 04:10 | R7.2 | Medicines-to-avoid advice disabled-until-verified (Q-020); no un-cited substitute line | Cannot paraphrase medical advice | Plan screen shows only the guard |
2026-12-03 04:10 | R9.3 | No emergency or health-line digits while Q-022 and Q-023 are unverified | clinical-safety: show "Call your local emergency number" | Call-button component stays unrendered when no verified number exists |
2026-12-03 04:10 | R9.4, R9.5, R9.6 | Go_Now works with no open alert; no hospital names or travel times; bilingual label | Caregiver can reach it when worried but no alert exists | Degraded_Mode |
2026-12-03 04:10 | R1.4, R1.5, R1.6, R10.5, R12.2 to R12.4, R13.5 to R13.7, R14.2 to R14.5, R15.3, R15.4, R16.3 to R16.6, R18 | Made testable: numbers of taps, key parity, bundled font, copy lint, theme contrast, link format, performance bars; added R18 (offline, privacy, performance, accessibility) | Draft criteria were not measurable | Tasks for each; properties P-DV-8 to P-DV-12 |
2026-12-03 04:10 | R1.1, Glossary | Illness_Day is elapsed 24 h blocks from the fever-start instant, not calendar days | Skeleton core must not depend on the display time zone (P-SK-9) | P-DV-1 |
2026-12-03 04:10 | R13.2 | All Bangla clinical strings stay `draft` at G1 | No official Bangla source verified (Q-021); BANGLA-DRAFT.md says so | Review notice on every screen with clinical text |
2026-12-03 04:10 | R3.2 (re mojibake) | Fixed corrupted characters in the draft's urine candidate quote ("4-6 hours") | Encoding damage in the input draft | None |

2026-12-03 04:15 (Asia/Dhaka) | tasks | DV-02 ordered first among clinical tasks; SR-1, 3, 4, 8, 10 accepted into the skeleton contract (R16), SR-2, 5, 6, 7, 9 declined with workarounds kept. | Critic G1 fix 2 and 4: warning-sign check has no enabled items until DV-02 lands. | tasks order; DV-16 depends on DV-02.

2026-12-03 16:07 (Asia/Dhaka) | R14.1 | "ink and indigo with bone text, a lantern or hourglass motif" replaced by the UI v2 tokens in DESIGN-SPEC section 3 and the lantern motif Bati (it replaces the hourglass); red only for urgent Alerts, Go_Now and the small hospital icon beside the "If in doubt, go to hospital now" line (DESIGN-SPEC section 2, task UI2-02). | UI v2, Koushik's decision 2026-12-03. | New spec .kiro/specs/ui-v2 (requirements U2-R3, U2-R20); tasks U2-B01, U2-C04; the hourglass icon id in eventTypes goes in U2-C04.
2026-12-03 16:07 (Asia/Dhaka) | R14.3 | Added: the oil gauge drains linearly with elapsed time and never changes color; the ring arc shows the share of the caregiver's own check interval that has passed since the last completed check. Meaning of R14.3 unchanged. | UI v2, Koushik's decision 2026-12-03. | ui-v2 properties P-U2-1, P-U2-3, P-U2-9; tasks U2-C03, U2-C04, U2-C08.
2026-12-03 16:07 (Asia/Dhaka) | R14.5 | "Motion SHALL stop under reduced-motion and be slow otherwise" replaced by: stop under reduced motion; otherwise ambient loops are slow (cycles of 3 s or more) and screen transitions last 150 to 900 ms, per DESIGN-SPEC section 7. | UI v2, Koushik's decision 2026-12-03. | ui-v2 U2-R49 to U2-R53; DECISIONS 16:07 rows on T3 and T6 durations and on loop periods.
2026-12-03 16:07 (Asia/Dhaka) | R4.2 (gap, no rule change) | R4.2 requires yes, no or not sure for each item; the current check has no No button; UI v2 DV-S7 closes the gap. | Found while applying DESIGN-SPEC section 2 (implementation gap note). | ui-v2 U2-R31, P-U2-8; tasks U2-C06 (data fields no and complete, P0) and U2-G02 (No button, P1).
2026-12-03 23:03 (Asia/Dhaka) | R14.1 | Tokens now in DV-REVISION.md; Bati is a clay prodip. | Koushik approved the new DV design 2026-12-03. | Run C1 revised (UI2-05R).
2026-12-03 23:03 (Asia/Dhaka) | R14.3 | Oil gauge removed; elapsed number and timeline carry elapsed time. | Koushik approved the new DV design 2026-12-03. | Run C1 revised (UI2-05R).
