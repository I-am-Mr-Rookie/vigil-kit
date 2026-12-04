# Requirements Document

> **Draft input, refined by Kiro.** The first draft was written outside Kiro on 2026-12-03 (Asia/Dhaka); see `docs/PROVENANCE.md`. Kiro refined it on 2026-12-03 (G1). Every change is in the "Kiro review log" at the end. These requirements say what must be true, not how to build it.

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
- **Feed**: a breast feed (left or right) or a bottle feed. Feeding both sides is two Feeds.
- **Tap**: one press of a control. Opening a sheet is one tap. Choosing an option that logs is one tap. Undo does not count.
- **Birth_Date**: the Baby's date of birth, entered once by the caregiver. Optional.
- **Ghost_Timer**: the home-screen timer showing the time since the last Feed.
- **Get_Help_Now**: the screen with a cited list of urgent symptoms in babies and how to get urgent help.
- **Changing_Of_The_Guard**: this App's Handoff_Summary flow.
- **Cited_Block**: a piece of shown clinical text stored as app data with a Citation to a verified quote (see `docs/clinical/quotes.json`).
- **Verified**: a quote with `verified: true` in `docs/clinical/quotes.json`. Only Verified quotes may back shipped rules or Cited_Blocks. Anything else ships **disabled**.

## Requirements

### Requirement 1: Two-tap logging

**Priority:** P0

**User Story:** As a parent holding a baby in the dark, I want to log a feed, diaper, sleep, or dose in two taps without typing, so that logging never fully wakes me or the baby.

#### Acceptance Criteria

1. THE Witching_Hour SHALL let a caregiver log each of these from the home screen in at most two taps, with the event time set to now:
   - a breast feed (left or right);
   - a bottle feed;
   - a diaper (wet, dirty, or both);
   - sleep start and sleep end;
   - a crying episode start and end;
   - a temperature reading;
   - a medicine dose.
2. WHEN a caregiver starts a breast feed, THE Witching_Hour SHALL show which side was used last, and SHALL start a running timer. One tap SHALL stop the timer, and one tap SHALL stop it and start the other side. The running timer SHALL survive closing the app, because it is derived from the log.
3. WHERE a caregiver enters a bottle amount, THE Witching_Hour SHALL record the caregiver's number and unit only, and SHALL NOT show targets, norms, or comparisons. The amount is optional and is chosen with a counter, not a keyboard.
4. WHEN logging, THE Witching_Hour SHALL offer quick backdating offsets (5, 15, and 30 minutes ago) and an exact time picker, in at most two additional taps. THE Witching_Hour SHALL reject a time more than 5 minutes in the future.
5. THE Witching_Hour SHALL allow an optional free-text note on a log, and SHALL never require typing for any other log. Typing a note is the only place the keyboard opens during logging.
6. WHEN a log is saved, THE Witching_Hour SHALL show an undo bar for 10 seconds, and SHALL confirm with a short vibration where supported.
7. IF a log is rejected, THEN THE Witching_Hour SHALL say why in plain words and SHALL keep what the caregiver entered.

### Requirement 2: Ghost timer

**Priority:** P0

**User Story:** As a parent at 3 a.m., I want to see at a glance how long it has been since the last feed, diaper, and sleep, so that I don't have to remember or calculate.

#### Acceptance Criteria

1. THE Witching_Hour home screen SHALL show the time since the last Feed as its largest element (at least twice the text size of any other timer), together with the time since the last diaper and the current or last sleep. "Last Feed" means the latest of left, right, and bottle Feeds.
2. WHILE the time since the last Feed grows, THE Witching_Hour SHALL make the candle glow behind the ghost gradually larger and brighter (glow radius and opacity), as a purely visual cue. The presence driving the glow SHALL be a continuous, non-decreasing function of elapsed time, with a fixed upper bound, and it SHALL stay at its floor while a feed runs. The ghost itself SHALL NOT change. The numeric time SHALL always be shown as text as well.
3. THE ghost and timers SHALL NOT change to warning colors, flash, or imply a threshold unless a cited Rule defines one.
4. WHEN a caregiver taps a timer, THE Witching_Hour SHALL show the exact time, the caregiver who logged it, and the side or type.
5. WHEN no Feed is logged, THE Witching_Hour SHALL show a plain empty state and SHALL NOT show a time.
6. WHILE the app is open, THE Witching_Hour SHALL update timers within 1 second of a new log and at least every 30 seconds otherwise.

### Requirement 3: Medicine guard

**Priority:** P0

**User Story:** As one of two exhausted caregivers, I want the app to know if my partner already gave the medicine, so that our baby never gets a double dose.

#### Acceptance Criteria

1. THE Witching_Hour SHALL let a caregiver create Medicine_Plans through the Vigil_Core Dose_Guard, with the minimum gap and the daily maximum copied from the prescription or label. The plan form SHALL have no default values and SHALL be labeled "from your prescription/label". While a plan is being created, it SHALL show "Check with your doctor or pharmacist".
2. WHEN a dose is attempted before the next allowed time, or when it would exceed the daily maximum, THE Witching_Hour SHALL block it by default and say, in plain words, who gave the last dose, when, and when the next dose is allowed.
3. THE Witching_Hour home screen SHALL show each Medicine_Plan's last dose and next allowed time.
4. THE Witching_Hour SHALL NOT include a drug list, medicine-name suggestions or presets, dose amounts, or any weight-based or age-based calculation. The plan name is free text typed once by the caregiver.
5. IF a caregiver overrides a block, THEN THE Witching_Hour SHALL require a typed reason, SHALL record the override, and SHALL show it in the handoff.
6. WHEN logs from two phones are merged and the merge shows a dose that breaks a plan, THE Witching_Hour SHALL show an urgent Alert that names both doses.

### Requirement 4: Changing of the guard

**Priority:** P0 (criteria 1, 2, 4, 5); P1 (criterion 3)

**User Story:** As the caregiver handing over at 3 a.m., I want a twelve-line summary, so that my partner can take over without waking me with questions.

#### Acceptance Criteria

1. WHEN a caregiver starts Changing_Of_The_Guard, THE Witching_Hour SHALL produce a Handoff_Summary of at most 12 lines. Since the last handoff, it SHALL cover:
   - feeds: count, last time, last side;
   - diapers: wet and dirty counts;
   - total sleep;
   - crying: total minutes;
   - medicines: last given, next allowed, overrides;
   - open Alerts;
   - notes.
2. THE summary SHALL never omit an unresolved Alert or a Medicine_Plan line, even if that makes it longer than 12 lines. When it must shorten, it SHALL drop notes first, and SHALL say how many notes were left out.
3. THE Witching_Hour SHALL let the caregiver show the summary on screen (P0), and share it as text or send the night's log to the partner's phone through the Vigil_Core transfer (P1).
4. WHEN the handoff is confirmed, THE Witching_Hour SHALL record it and restart the "since last handoff" period.
5. THE summary SHALL contain only what was logged. It SHALL NOT interpret or comment on the counts.

### Requirement 5: Get help now

**Priority:** P0

**User Story:** As a frightened parent, I want urgent-symptom guidance one tap away, so that I know when to call for help.

#### Acceptance Criteria

1. THE Witching_Hour SHALL show a Get_Help_Now control on every screen, including first run, About, and the demo.
2. WHEN Get_Help_Now opens, THE Witching_Hour SHALL show, offline, a list of Cited_Blocks. Each block SHALL be a Verified quote, shown verbatim, with source name, locator, and link. The list SHALL contain only Verified quotes. It SHALL also show "If in doubt, seek care now."
3. THE Witching_Hour SHALL NOT show UK-only contact instructions (such as "Call 111") to users. Where a Verified quote contains one, the block SHALL be shown only with the quote text that excludes it, or not at all.
4. THE Witching_Hour SHALL show an emergency call button only for numbers Verified on an official source. Otherwise it SHALL show "Call your local emergency number".
5. THE Witching_Hour SHALL NOT claim that the list is complete.

### Requirement 6: Crying curve and coping

**Priority:** P1

**User Story:** As a parent in week six of a crying baby, I want to see the crying trend and what a health source says about crying, and to get support when I am at my limit.

#### Acceptance Criteria

1. THE Witching_Hour SHALL chart logged crying minutes per day for the last 7 days, with a text table alternative. The chart SHALL have no target line, norm band, or color judgement.
2. WHERE the Birth_Date is set, THE Witching_Hour SHALL show the Baby's age in weeks next to a Cited_Block that quotes when crying commonly peaks. The peak marker on the chart SHALL start at the earliest bound of the quote. THE Witching_Hour SHALL NOT say whether this Baby cries more or less than usual.
3. THE Witching_Hour SHALL offer a "Need a break?" card made only of Verified Cited_Blocks. WHEN no verified coping quote exists beyond the crying red-flag quote, THE card SHALL show that quote and the Get_Help_Now link. Coping advice (such as putting the Baby down somewhere safe, or never shaking a baby) SHALL ship only when a Verified official quote supports it. Otherwise it is disabled.
4. THE crying chart and the coping card SHALL each link to Get_Help_Now.

### Requirement 7: Young-baby fever rule

**Priority:** P1

**User Story:** As a parent of a baby under 3 months, I want to be told at once when a logged temperature needs urgent medical advice.

#### Acceptance Criteria

1. WHEN a temperature is logged, THE Witching_Hour SHALL record whether the Baby is under 3 months old at the time of the reading. WHERE the Birth_Date is set, it SHALL be derived from the Birth_Date (calendar months). WHERE it is not set, THE Witching_Hour SHALL ask "Is your baby under 3 months old?" with Yes, No, and Not sure, and SHALL treat Not sure as Yes.
2. WHEN a logged temperature of a Baby under 3 months meets or exceeds the cited threshold, THE Witching_Hour SHALL open an urgent Alert that quotes the source and links to Get_Help_Now.
3. THE fever Rule SHALL ship only with a Verified Citation (NICE NG143, Q-010). Otherwise it SHALL be disabled.
4. THE Witching_Hour SHALL record the temperature in degrees Celsius and the measuring method chosen by the caregiver, and SHALL NOT interpret readings below the threshold. It SHALL show no "normal" or "fine" label for any reading.
5. THE Witching_Hour SHALL NOT convert units in v1 (see P2 in the review log).

### Requirement 8: Wet-diaper tally

**Priority:** P1 (criteria 1, 2); P2 (criterion 3)

**User Story:** As a parent, I want to see my baby's wet diaper count next to what a health service says, without the app judging.

#### Acceptance Criteria

1. THE Witching_Hour SHALL show wet and dirty diaper counts for the last 24 hours.
2. WHERE the Birth_Date is set, the Baby is at least as old as the Verified source's stated day, and a Verified source gives a minimum number of wet diapers, THE Witching_Hour SHALL show today's wet count next to the cited quote, verbatim, with no verdict word and no color change.
3. WHEN the log covers a full 24 hours after that day, and fewer wet diapers than the cited minimum were logged, THE Witching_Hour MAY open a due Alert that shows the quote and links to Get_Help_Now. This criterion is disabled by default, and ships only after a clinical review of the quote, because the quote is about "heavy, wet nappies" and the log cannot tell heavy from light.

### Requirement 9: Candlelit identity

**Priority:** P0

**User Story:** As a parent at night, I want a screen that doesn't glare, and that feels calm rather than clinical.

#### Acceptance Criteria

1. THE Witching_Hour SHALL use the candlelit identity in the design-language steering (near-black, ember red and amber, candle glow, the ghost), clearly distinct from Dengue Vigil. Typeface Fredoka. Category colors for feeds (amber), diapers (teal) and sleep (lavender), each with a word and an icon.
2. THE Witching_Hour SHALL be silent by default, and SHALL confirm actions only with a gentle vibration where supported.
3. THE Witching_Hour SHALL make no claim that its colors or light help babies sleep. Its palette is described only as reduced glare for the caregiver.
4. THE Witching_Hour SHALL use no pure white, no large bright fills, and no full-screen flash. All text SHALL meet WCAG 2.2 AA contrast. Urgent red SHALL appear only on urgent Alerts and the Get_Help_Now control.
5. THE Witching_Hour SHALL respect reduced motion: the ghost and the mobile SHALL not move, and the glow SHALL still change, without easing.
6. Primary controls SHALL be at least 56 by 56 CSS px and sit in the bottom 40% of a 360 by 640 screen. Other controls SHALL be at least 48 by 48.

### Requirement 10: Safety framing

**Priority:** P0

**User Story:** As a parent, I want to know what this app is and is not, so that I never mistake it for medical advice.

#### Acceptance Criteria

1. WHEN first opened, and in About, THE Witching_Hour SHALL state:
   - what it does;
   - what it does not do (no medical advice, no diagnosis, no dosing);
   - "If in doubt, seek care now."
2. THE Witching_Hour SHALL NOT provide feeding schedules, sleep training, or feeding or sleep targets.
3. THE Witching_Hour copy SHALL NOT contain reassurance words ("safe", "normal", "nothing to worry about", "no need to see a doctor") about the Baby, SHALL NOT contain dose units (mg, mL per dose), and SHALL NOT use "likely" or "unlikely". A copy lint SHALL enforce this. The only unit text allowed is the bottle-amount unit in the unit label keys.
4. THE Witching_Hour SHALL say in About that alerts are computed only while the app is open.

### Requirement 11: Demo scenario "Week six, 3 a.m."

**Priority:** P0

**User Story:** As a judge or a demo recorder, I want a realistic night I can open from a link and step through, so that the app's value is clear in under a minute.

#### Acceptance Criteria

1. THE Witching_Hour SHALL include a demo scenario with a 6-week-old Baby and two caregivers, covering about 22:00 to 05:00. It SHALL include alternating feeds, diapers, a crying episode, and one Medicine_Plan.
2. THE scenario's medicine SHALL use the generic placeholder name "Demo medicine" and demo parameters, clearly labeled as demo data and not as dosing guidance.
3. THE scenario SHALL include a moment where the second caregiver tries a dose too early and is blocked with who gave the last dose, and when.
4. THE scenario SHALL include a Changing_Of_The_Guard handoff at about 03:00.
5. THE Witching_Hour SHALL provide a link for each scripted moment (`#/demo/<scenarioId>?t=<momentId>`), for use by the demo kit.
6. THE demo SHALL NOT read or change the caregiver's real data.

### Requirement 12: Quality bars (inherited, app-specific checks)

**Priority:** P0

**User Story:** As a judge, I want the app to be fast, accessible, and silent on the network.

#### Acceptance Criteria

1. THE Witching_Hour first-load JavaScript SHALL be at most 200 KB compressed, and the app SHALL be interactive in under 3 seconds on the throttled mid-range mobile profile.
2. THE Witching_Hour SHALL work fully offline after the first visit and SHALL make no request except its own assets.
3. THE automated accessibility scan SHALL find zero serious or critical violations on each P0 screen, in the one candlelit theme.
4. EVERY correctness property in the design SHALL have a property-based test with at least 1,000 cases in the full suite.

## Kiro review log

`date time (Asia/Dhaka) | requirement ids | change | why | impact on design or tasks`

2026-12-03 04:10 | Glossary | Added Tap, Birth_Date, Cited_Block, Verified; "Feed" now means one side or bottle. | "Two taps" and "verified" were undefined, so they were untestable. | Event model uses one event type per feed kind (design 2).
2026-12-03 04:10 | R1.1, R1.2 | Defined "two taps" and event time as now. Running breast-feed timer must survive app close. | Testable flow count. A timer held in memory would be lost at 3 a.m. | Timer is derived from the log (P-WH-4). Flow table is data (P-WH-11).
2026-12-03 04:10 | R1.1, R3 | Removed "both" as a single feed event and moved it to two Feeds. Diaper "both" logs wet and dirty events. | Handoff counts per event type are exact only if each event has one kind. | Types `wh.feed_left`, `wh.feed_right`, `wh.feed_bottle`, `wh.diaper_wet`, `wh.diaper_dirty`.
2026-12-03 04:10 | R1.3 | Bottle amount is optional, chosen with a counter, and has no comparison. | The skeleton has no free-text field, and an amount shown against a norm is a target. | Unit labels are the one allowed unit text (R10.3). Risk noted for the clinical lane.
2026-12-03 04:10 | R1.4, R1.6, R1.7 | Added the 5-minute future limit, the undo bar, and error handling that keeps input. | Matches skeleton R1.4, R1.5, R1.6. A rejected log must not lose data. | Design 7.
2026-12-03 04:10 | R2.1 to R2.6 | Ghost is a continuous, bounded, non-decreasing function. It shows text too. No empty-state time. 1 s and 30 s refresh. | "Gradually more present" could hide a threshold or a color jump. | P-WH-2. Ghost constant is a visual parameter in theme data, not a clinical number.
2026-12-03 04:10 | R3.1, R3.2, R3.4, R3.5, R3.6 | Block also covers the daily maximum. Added override with reason, no name presets, and a merge-violation alert. | Skeleton Dose_Guard checks both limits and raises merge violations. The first draft was silent on both. | P-WH-1. Uses `logDose`, `doseViolations`.
2026-12-03 04:10 | R4.2, R4.5 | Cut order is notes first. Medicine plan lines are never dropped. No interpretation in the summary. | A dropped plan line could cause a double dose. | P-WH-6.
2026-12-03 04:10 | R4 priority | Split R4.3: on-screen summary is P0, share and transfer are P1. | Skeleton file transfer is P0 but QR is P1; keeps a P0 path. | Tasks WH-12, WH-26.
2026-12-03 04:10 | R5.2, R5.3, R5.4 | The Get_Help_Now list may contain only Verified quotes. Today that is Q-011 (fever under 3 months) and Q-012 (dehydration signs). "Call 111" is UK-only and is not shown. No emergency number is verified (Q-022, Q-023 unverified). | `docs/clinical/SOURCES.md` findings 3 and 4. The draft asked for a "list of urgent symptoms", but no verified general list exists. | Design 4 lists enabled and disabled blocks. Interface request for the clinical lane: more Verified baby urgent-symptom quotes.
2026-12-03 04:10 | R6.3 | The coping card may use only Verified quotes. Q-015 is verified; "put the baby down safely" and "never shake" are not (Q-024 not found). Those items ship disabled. | Clinical-safety: a quote that cannot be verified does not ship. | Disabled block `wh.cb.coping_putdown`, `wh.cb.coping_shake`.
2026-12-03 04:10 | R6.1, R6.2 | Added table alternative, no target or norm band. Peak marker starts at 6 weeks (earliest bound of Q-014). | Accessibility, and clinical-safety "earliest bound" rule. | Chart design 6.
2026-12-03 04:10 | R7.1, R7.4, R7.5 | Age band is recorded at log time. If the Birth_Date is unset, ask, and treat "Not sure" as under 3 months. Celsius only in v1. No "normal" label. | The skeleton rule engine has no age gate, so the age must be in the event. Failing toward an alert is the safer error. °F conversion needs a rounding decision that would invent a number. | Rule `wh.fever_under_3m` matches `ageBand = under3m`. P-WH-7, P-WH-8.
2026-12-03 04:10 | R8 | Split. Counts and cited quote beside the count are P1. The "fewer than" alert is P2 and disabled by default. | Q-013 says "heavy, wet nappies" for a feeding-sign context, and the log cannot tell heavy from light. An alert would be a verdict. Day 5 start is from the quote. | Rule `wh.wet_diaper_min` ships with `enabled: false`.
2026-12-03 04:10 | R9.4 to R9.6 | Made palette, motion, and touch size testable. Red only for urgent. | Design-language steering. | `contrastReport` test, P-WH-2.
2026-12-03 04:10 | R10.3, R10.4 | Added a copy lint for reassurance, "likely", and dose units, and the alerts-only-while-open statement. | Clinical-safety "Forbidden" list; skeleton R8.6. | P-WH-10.
2026-12-03 04:10 | R11.2, R11.5, R11.6 | Fixed the placeholder name, link format, and demo isolation. | Skeleton R14. | Scenario data (design 9).
2026-12-03 04:10 | R12 (new) | Added app-level quality bars. | The tech steering bars apply to each app; they had no requirement id. | Tasks WH-30 to WH-32.

2026-12-03 04:15 (Asia/Dhaka) | R1.5, R6.2, R7.1 | Skeleton requests SK-REQ-1, 3, 5, 6, 7, 8 accepted (skeleton R16); SK-REQ-2 (note carrier) and SK-REQ-4 (activeAfter) declined, so notes stay P2 and wh.wet_diaper_min stays disabled. | Critic G1: handoffExtras must exist before SK-08 freeze. | WH-xx tasks use skeleton design 3.14; no change to P0 scope.

2026-12-03 16:07 (Asia/Dhaka) | R9.1 | Kept the candlelit identity. Added: typeface Fredoka; category colors for feeds (amber), diapers (teal) and sleep (lavender), each with a word and an icon. | UI v2, Koushik's decision 2026-12-03. | ui-v2 U2-R7; tasks U2-H01, U2-H02.
2026-12-03 16:07 (Asia/Dhaka) | design 7 (fonts) | Typography changed to Fredoka (DESIGN-SPEC section 3.5). The design line still said "system serif stack" although DS-WH had shipped Fraunces and Plus Jakarta Sans; both packages are to be removed from the app and from docs/THIRD-PARTY.md by a code task, not by this spec change. | UI v2, Koushik's decision 2026-12-03. | ui-v2 task U2-H02.

2026-12-04 12:00 (Asia/Dhaka) | R2.2, R2.5, R9.1 | Presence now drives the glow radius and opacity behind the ghost, not the ghost's opacity. Same formula, same worked values (0.15, 0.40, 0.575, 1.00). The brown candlelit palette is replaced by the DV R2 family (night default, day as DV). | Koushik's decision 2026-12-04 (docs/design/ui-v2/WH-REVISION.md). | ui-v2 U2-R22, P-U2-6; P-WH-2 still holds (smoothstep is monotone).
