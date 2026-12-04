# Design: Witching_Hour (`/apps/witching-hour`)

Status: G1 draft by the spec steward, 2026-12-03. Written against the Vigil_Core interface in `.kiro/specs/vigil-skeleton/design.md` section 3 (branch `g1-sk`, PR #2, still WIP). Requirement ids (R1..R12) refer to `requirements.md` in this folder. Skeleton property ids are `P-SK-n`.

## 1. Shape of the app

The app supplies an `AppConfig` (skeleton 3.10) and nothing else. Core owns routing, shell, Get_Help_Now button, first run, About, handoff, transfer, demo bar, storage, service worker.

```
apps/witching-hour/
  index.html, main.ts            main.ts: mountApp(config, root)
  src/
    config.ts                    builds AppConfig
    data/
      eventTypes.ts              EventTypeDef[] (section 2)
      rules.ts                   RuleSpec[] (section 3), cited
      citedBlocks.ts             Cited_Block[] for Get_Help_Now, crying, coping (section 4)
      caregiverParams.ts         [] (none; see 3)
      scenario.ts                "Week six, 3 a.m." (section 9)
      theme.ts                   ThemeTokens + ghost constants (section 7)
    copy/en.ts                   Catalog (en only; status "reviewed" or "source-verbatim")
    domain/                      pure functions, no DOM (section 5)
      lastFeed.ts, feedSide.ts, sleep.ts, crying.ts, diaperCounts.ts,
      ageBand.ts, ghost.ts, handoffLines.ts, flows.ts
    screens/                     Preact, composes @vigil/core/ui (section 6)
    glyphs/                      inline SVG paths: ghost, candle, bottle, drop, moon, thermometer
  test/                          unit, property (test/props), data checks
  public/                        manifest.webmanifest, icons
```

Language: English only in v1. `defaultLang: "en"`, the `bn` catalog is an empty object that the skeleton's `missingKeys` ignores for this app (interface request SK-REQ-6). The app never imports from `apps/dengue-vigil`.

## 2. Event types (`data/eventTypes.ts`)

All have `quickLog` false unless marked. Fields use only the skeleton kinds (`choice`, `count`, `value`, `flag`, `checklist`). Free text exists only in core.

| Type | Fields | Notes |
|---|---|---|
| `wh.feed_left` | none | `quickLog: true`. Starts a breast-feed timer. |
| `wh.feed_right` | none | `quickLog: true`. Same. |
| `wh.feed_bottle` | `amount` value (optional, 1 to 500), `unit` choice (`ml`,`oz`) | Amount is the caregiver's number only. Range is an input limit, not a clinical number. |
| `wh.feed_end` | none | `quickLog: true`. Ends the running breast-feed timer. |
| `wh.diaper_wet` | none | `quickLog: true`. "Both" logs `wh.diaper_wet` and `wh.diaper_dirty` with the same `occurredAt`. |
| `wh.diaper_dirty` | none | `quickLog: true`. |
| `wh.sleep_start` | none | `quickLog: true`. |
| `wh.sleep_end` | none | `quickLog: true`. |
| `wh.cry_start` | none | `quickLog: true`. |
| `wh.cry_end` | none | `quickLog: true`. |
| `wh.temp` | `tenthsC` value (300 to 450, input limits), `method` choice (`oral`,`ear`,`armpit`,`forehead`,`rectal`,`other`), `ageBand` choice (`under3m`,`not_under3m`) | The sheet shows °C with a stepper in 0.1 steps. `ageBand` is set by the app (section 5.6), never by a free choice when the Birth_Date is known. |
| `wh.profile` | `birthDay` (see SK-REQ-3), `weeksOld` count (0 to 20) as interim | Latest non-voided wins. Optional. |
| `wh.note` | none | The note text is carried by core note support (SK-REQ-2). |

Dose and plan events are core (`core.dose`, `core.plan`); the app never defines them. Backdating: every type accepts `occurredAt` from `NewEvent`.

Why one type per kind: `HandoffSummary.counts` counts by type only (skeleton 3.7). With one type per kind, counts are exact with no extra core support. Start and end are separate events so the log stays append-only and a running timer is just "the latest start with no later end" (R1.2).

## 3. Cited rules as data (`data/rules.ts`)

Rules are `RuleSpec` objects. Each citation is generated from `docs/clinical/quotes.json` by a build step (task WH-05), so the quote string cannot drift. A data test compares them (P-WH-9).

| Rule id | Kind | Selector and test | Severity | Source quote | `enabled` | Reason |
|---|---|---|---|---|---|---|
| `wh.fever_under_3m` | `threshold` | event `wh.temp` where `ageBand = under3m`, field `tenthsC`, `gte`, `380` | `urgent` | Q-010 (NICE NG143, 1.2.12): "Recognise that children younger than 3 months with a temperature of 38°C or higher are in a high-risk group for serious illness." Derivation: 38°C is 380 tenths. Single bound, no range. | `true` | Verified. R7. |
| `wh.wet_diaper_min` | `count` | event `wh.diaper_wet`, window 24 h, `lte`, `5` | `due` | Q-013 (NHS): "From day 5 onwards, wet nappies should start to become more frequent, with at least 6 heavy, wet nappies every 24 hours." Derivation: at least 6, so `lte 5` is the shortfall. | `false` | R8.3 is P2 and needs clinical review. The core `count` rule cannot start after day 5 (SK-REQ-4). It would fire on every empty day, so it stays off. |

Rules that do not exist because their quotes are unverified: emergency numbers (Q-022, Q-023), any urine or fluid threshold, any NHS crying coping rule (Q-024). The app has no `caregiverParams` (no rule needs caregiver input); the Dose_Guard takes its numbers from the plan the caregiver enters.

Alert text (`wh.rule.fever_under_3m.msg`): "This temperature needs urgent medical advice for a baby under 3 months. Tap Get help now." It is a prompt to seek care. It makes no diagnosis, and it is shown only at or above the cited bound. Below the bound nothing is shown (R7.4).

## 4. Cited_Blocks (`data/citedBlocks.ts`)

```ts
interface CitedBlock {
  id: string; use: "get_help" | "crying_peak" | "coping" | "diaper_context";
  quoteId: string;            // id in docs/clinical/quotes.json
  citation: Citation;         // generated from that entry
  enabled: boolean;           // false when verified is false or a review is pending
  lead?: string;              // catalog key, plain prefix like "A health service says:"
}
```

| Block id | Use | Quote | `enabled` |
|---|---|---|---|
| `wh.cb.help_fever` | get_help | Q-011: "is under 3 months old and has a temperature of 38C or higher, or you think they have a high temperature" (NHS). The locator says "Call 111"; the app shows the quote and not the locator's phone number. | true |
| `wh.cb.help_dehydration` | get_help | Q-012: "is dehydrated – such as nappies that are not very wet, sunken eyes, and no tears when they're crying" (NHS) | true |
| `wh.cb.crying_peak` | crying_peak | Q-014 (RCH): "Crying typically peaks at 6-8 weeks of age, averaging 2-3 hours/day". Shown whole. Chart marker starts at 6 weeks, the earliest bound. | true |
| `wh.cb.coping_redflag` | coping | Q-015 (RCH): "Excessive crying is a risk factor for abusive head trauma" | true |
| `wh.cb.coping_putdown` | coping | Needs a verified official quote (Q-024 not found) | false |
| `wh.cb.coping_shake` | coping | Same | false |
| `wh.cb.emergency_number` | get_help | Q-022, Q-023 unverified, so the button reads "Call your local emergency number" with no number | false |
| `wh.cb.diaper_context` | diaper_context | Q-013, shown beside the count only after day 5 (needs Birth_Date) | true (P1) |

Get_Help_Now content is therefore two quoted lines today, plus the fixed line "If in doubt, seek care now." The app states it is not a full list (R5.5). Interface request to the clinical lane: more Verified baby urgent-symptom quotes (breathing, feeding, colour, floppiness) from NHS or WHO. When added, they are data only; no code change.

Note on Q-014: the quote includes "averaging 2-3 hours/day". It is shown only as part of the whole quote, never as a number on the chart. The chart has no norm band.

## 5. Domain logic (pure, `src/domain/`)

All functions take `VigilEvent[]` already filtered by `effectiveEvents`, and `Instant` values. None reads a global clock.

1. `lastFeed(events): VigilEvent | null`: the maximum by `compareEvents` over `wh.feed_left`, `wh.feed_right`, `wh.feed_bottle`.
2. `lastBreastSide(events)`: the type of the latest `wh.feed_left` or `wh.feed_right`. `runningFeed(events)`: the latest breast feed with no later `wh.feed_end` and no later breast feed. A stop-and-switch tap logs `wh.feed_end` and the other side's feed with the same `occurredAt`.
3. `sleepTotal(events, from, to)`: sum of closed intervals from `wh.sleep_start` to the next `wh.sleep_end`, clipped to `[from, to]`. An open interval counts up to `to`. A second start while open is ignored. An end with no start is ignored.
4. `cryMinutesPerDay(events, now, tzOffsetMin)`: 7 day bins ending at the local day of `now`, using the same pairing rule as sleep. Day boundaries use the current device offset (skeleton 4: time zone never enters a computation; only the bin edges use it).
5. `diaperCounts(events, now, window)`: counts of `wh.diaper_wet` and `wh.diaper_dirty` in `(now - window, now]`, from `projectionAt(...).countIn`.
6. `ageBand(birth: Instant | null, at: Instant, answer?: "yes" | "no" | "not_sure")`: with a Birth_Date, `under3m` iff `at` is before birth plus 3 calendar months (in UTC date arithmetic on the birth day). Without one, `yes` and `not_sure` give `under3m`, `no` gives `not_under3m`. The unset-and-unanswered case is not allowed: the sheet cannot be submitted.
7. `ghostPresence(elapsed: Duration): number`: see 7.
8. `handoffExtraLines(...)`: see 8.
9. `flows`: a data table of each log's tap path, used by the UI and the flow test (P-WH-11). Example: `feed_left: ["open Feed", "Left"]`. Quick-log types with no sheet are 1 tap on the type button plus the two-tap path for backdating.

## 6. Screens

| Screen | Content | Reqs |
|---|---|---|
| Home (`ScreenRegistry.home`) | Top: `AlertStack` (urgent pinned). Center: ghost + Ghost_Timer (largest). Below: diaper timer, sleep timer, running breast-feed timer if any, one card per Medicine_Plan (last dose, next allowed). Bottom 40%: 2 by 3 grid of 56 px `LogButton`s: Left, Right, Bottle, Wet, Dirty, Sleep. A "More" button opens a sheet with cry start/end, temperature, medicine dose, note. | R1, R2, R3 |
| Log sheets | `LogSheet` for bottle, temperature, backdate. `DoseSheet` for doses. The age question (R7.1) when needed. | R1, R3, R7 |
| Signature (`signature`) | The hero card: the dial, the ghost drawn from `ghost.svg`, and the number block. `ghostPresence` drives the amber glow radius and opacity behind the ghost. Static when reduced motion, except that the glow still updates. | R2 |
| Tab "Night" (`extraTabs`) | Timeline of today's events, with undo for any event, and the diaper counts for 24 h. | R1, R8 |
| Tab "Crying" (P1) | 7-day bars, text table, `wh.cb.crying_peak` beside age in weeks, the "Need a break?" card, links to Get_Help_Now. | R6 |
| Handoff | Core `HandoffView`, fed by `buildHandoff` plus the app's extra lines. | R4 |
| Get_Help_Now | Core `HelpButton` opens the app's `help` config: the enabled `get_help` blocks and the fixed line. | R5 |
| First run, About, Settings, Transfer, Demo bar | Core primitives with app copy. Settings adds "Baby's birth date" (a date picker; optional). | R10, R11 |

Plan cards: `PlanForm` (core) with the label "from your prescription/label". A blocked dose opens `DoseSheet` with who gave the last dose, when, and the next allowed time; the override needs a typed reason (R3.5).

## 7. Theme and ghost (`data/theme.ts`)

Id `candle`. Palette (contrast on `bg` / `surface`, computed 2026-12-03 with the WCAG formula):

| Token | Value | Contrast on bg / surface |
|---|---|---|
| bg | `#0C0807` | |
| surface | `#1A1210` | |
| text | `#EBD9C3` | 14.5 / 13.4 |
| textDim | `#B8A08A` | 8.0 / 7.4 |
| accent (ember) | `#E8913A` | 8.1 / 7.5 |
| urgent | `#FF8A78` | 8.7 / 8.1 |
| due | `#E6B450` | 10.5 / 9.7 |
| info | `#9FB8C8` | 9.7 / 8.9 |
| focus | `#F2C879` | 12.6 / 11.7 |
| border | `#7A6454` | 3.6 / 3.3 (UI component bound 3.0) |

Fonts: Fredoka (variable, `wght` 300 to 700, OFL-1.1, bundled from `@fontsource-variable/fredoka`, verified on npm before adding) for display, numerals and body: display weight 600, body 400 to 500, tabular digits (UI v2, DESIGN-SPEC section 3.5). It replaces Fraunces and Plus Jakarta Sans, which were bundled by DS-WH although this line still named a system stack; the two old font packages are removed from Witching Hour and from `docs/THIRD-PARTY.md` (ui-v2 task U2-H02). No remote fonts. Radius is large, spacing generous. Motion `slow` is 1200 ms; reduced motion sets it to 0.

Glyphs: ghost (rounded sheet shape with two eyes), candle, bottle, drop, moon, thermometer. Shapes accompany every state, so color is never the only cue. Urgent alerts use the core octagon marker plus text.

Ghost: `ghostPresence(elapsed) = floor + (1 - floor) * smooth(min(elapsed / GHOST_FULL, 1))` with `floor = 0.15`, `GHOST_FULL = 6 h`, and `smooth` a fixed S-curve (`x*x*(3-2x)`). These are visual constants in `theme.ts`, labeled "visual only, no clinical meaning", and are not tied to any rule. The ghost drawing never changes; presence drives the glow behind it: radius `70 + 60 x presence`, opacity `(0.18 + 0.62 x presence) x glowA`. A running feed gives the floor. The palette claim in R9.3 is only reduced glare.

## 8. Dose_Guard and Handoff_Summary use

Dose_Guard:
- Plans: `vigil.savePlan` through core `PlanForm`. No defaults, no list.
- Every dose goes through `vigil.logDose`. The app has no other path (`log()` rejects `core.` types).
- Home plan card: `plansOf(events)` and `checkDose({plan, events, proposedAt: now})` give "last given by X at T" and `nextAllowedAt`.
- A blocked attempt shows `DoseCheck.lastDose.caregiver`, its time, and `nextAllowedAt`. Both `reasons` have plain text (`too_soon`, `max_in_24h`).
- After a merge, `doseViolations` feeds the urgent core Alert (R3.6).

Handoff_Summary:
- `vigil.handoff(watchId)` returns the core summary. `renderHandoffText` renders core lines (counts by type, last by type, plans, overrides, alerts).
- The app supplies extra lines through SK-REQ-1: feeds total and last side, wet and dirty counts, sleep total, crying minutes, notes. Line budget: 1 header, 1 feeds, 1 diapers, 1 sleep, 1 crying, 1 per plan, 1 per open Alert, then notes while the total stays at most 12. Plan lines and Alert lines are never dropped.
- `vigil.confirmHandoff` writes `core.handoff`; the next period starts there.

## 9. Demo scenario "Week six, 3 a.m." (`data/scenario.ts`)

Id `week-six`. Start 2026-12-02 22:00 Asia/Dhaka (16:00Z). Baby label "Demo baby", 6 weeks old (a `wh.profile`). Caregivers "Ma" and "Baba". About 40 events from 22:00 to 05:00: feeds alternate Ma and Baba, diapers, one 40-minute crying episode around 01:00, sleeps, and a `core.plan` "Demo medicine" (labeled demo, gap 4 h, max 4, demo parameters only) with a dose by Ma at 00:30.

| Moment id | Time | What it shows |
|---|---|---|
| `early-dose` | 01:40 | Baba taps the dose. It is blocked: "Ma gave a dose at 00:30. Next dose allowed at 04:30." |
| `crying` | 01:00 | The crying chart and the peak marker. |
| `handoff` | 03:00 | Changing_Of_The_Guard summary. |
| `ghost` | 03:20 | The ghost at 2 h 40 min since the last feed. |

The scenario has no temperature at or above the bound (the demo must not show an urgent fever alert as a health event). A test checks the scenario validates against `eventTypes` and that `early-dose` is blocked (P-WH-14). The demo link format is `#/demo/week-six?t=<momentId>`.

## 10. Skeleton interface requests

| Id | Request | Why | Interim if refused |
|---|---|---|---|
| SK-REQ-1 | A hook on `renderHandoffText` or `AppConfig`: `handoffExtras(input: { events; periodStart; periodEnd; t; fmt }): readonly string[]`, returning app-computed lines that count toward the line budget and sort between core lines and notes. | Sleep total, wet and dirty counts, crying minutes, and last breast side need pairing or field logic the core cannot know. `handoffLabels?: readonly string[]` in 3.10 is not enough: it has labels, no values. | App renders its own text view for the handoff and uses `buildHandoff` for alerts and plans only. Loses the shared share and print buttons. |
| SK-REQ-2 | A note carrier: `core.note` with `{ text, refEventId? }`, or a `FieldDef` kind `"note"` on any type. | R1.5 asks for an optional free-text note. 3.3 says no free text exists outside the listed core places. | Notes ship as P2 and are dropped from the first handoff. |
| SK-REQ-3 | A `FieldDef` kind `"date"` (stored as an `Instant`, local-day midnight), or `Watch.birthAt?: Instant`. | Birth_Date for age in weeks and the under-3-months band (R6.2, R7.1, R8.2). | `wh.profile` stores `weeksOld` as a count and the app derives the date. Age band uses 14 weeks as an upper bound if only weeks are known, noted in the derivation as "conservative: alerts for a slightly older baby, never misses one under 3 months". |
| SK-REQ-4 | An optional `activeAfter?: { anchor: EventSelector; offset: Duration }` on `RuleBase`. | R8.3 needs "after day 5 from birth" and "after a full 24 h of log". Not needed for P0 or P1. | Rule stays disabled (design 3). |
| SK-REQ-5 | `ScreenContext` should expose the plans list and `checkDose` helper results directly, or the app must import `plansOf` and `checkDose` from `@vigil/core`. Please confirm both are exported. | Home plan cards. | Import the two functions (already in 3.6); no change if confirmed. |
| SK-REQ-6 | `missingKeys` must accept an app with only `en`, via `AppConfig.langs?: readonly Lang[]`. | Witching_Hour is English only; the skeleton test fails on missing `bn` keys otherwise (R12.5). | Ship an empty `bn` catalog that falls back to `en`, and exempt it in the test. |
| SK-REQ-7 | `HelpConfig` and `FirstRunConfig` are named in 3.10 but not defined. Need their field lists. | Get_Help_Now and first run. | App assumes `{ blocks: CitedBlock-like[]; fixedLineKey; emergencyLabelKey }` and adapts when defined. |
| SK-REQ-8 | Confirm that `quickLog` types log with one tap on the button and that the undo bar and backdate sheet open without an extra tap. | R1.1 and R1.4 tap counts. | Adjust the flow table. |

## 11. Correctness properties

Each has one test file under `apps/witching-hour/test/props/`. Counts: 1,000 runs full, 50 fast (`FC_RUNS`), failures print seed and shrunk case and the case is saved to `test/regressions/`. Generators reuse `@vigil/core/testing` arbitraries and the app's `arbWhEvents`. Reference model: `test/reference/` with deliberately simple loops (O(n²) is fine).

| Id | Property | Reqs | Test file |
|---|---|---|---|
| P-WH-1 | **No early dose through the app.** For any plan, any events from both caregivers in any order, and any attempt path through `logDose` without override, the log never contains two doses closer than the gap, and never exceeds the daily maximum within any 24 h window. A blocked attempt reports the true latest dose and `nextAllowedAt`. | R3.1, R3.2 | `dose.prop.test.ts` |
| P-WH-2 | **Ghost presence (the glow) is monotone and bounded.** `ghostPresence`, and the glow radius and opacity derived from it, are non-decreasing, within `[floor, 1]`, continuous (no jump above a small epsilon between near values), and independent of any rule or alert. The home view's timer color tokens are the same at 1 minute and at 20 hours. | R2.2, R2.3, R9.4 | `ghost.prop.test.ts`, `ui2-ghost.prop.test.ts` |
| P-WH-3 | **Last feed is the latest of three.** `lastFeed` equals a reference scan, for any order, and `sinceLast` is never negative (including events up to 5 minutes in the future). | R2.1, R2.5 | `lastfeed.prop.test.ts` |
| P-WH-4 | **Breast side and running timer.** `lastBreastSide` and `runningFeed` equal a reference model for any event order. A stop-and-switch always yields a running feed on the other side. After `merge`, results do not depend on merge order. | R1.2 | `breast.prop.test.ts` |
| P-WH-5 | **Pairing totals.** `sleepTotal` and `cryMinutesPerDay` equal a reference model; are never negative; never exceed the window; ignore a duplicate start or an orphan end; and the 7 bins sum to the total over the same span. Results are equal for shuffled input. | R4.1, R6.1 | `pairing.prop.test.ts` |
| P-WH-6 | **Handoff never drops a safety line.** For any events: every open or acknowledged Alert id and every plan line appears in the text; with no more than 2 alerts and 1 plan, line count is at most 12; notes are cut first and the cut count is shown; voided events never appear. | R4.1, R4.2, R4.5 | `handoff.prop.test.ts` |
| P-WH-7 | **Fever rule matches the reference.** `evaluate` fires `wh.fever_under_3m` for exactly the non-voided `wh.temp` events with `ageBand = under3m` and `tenthsC >= 380`, for any order; it never fires below 380; it never fires when `ageBand = not_under3m`; with the rule `enabled: false` it never fires. | R7.2, R7.4 | `fever.prop.test.ts` |
| P-WH-8 | **Age band is conservative.** `ageBand` is monotone in time (once `not_under3m`, never back); matches a calendar-month reference at the boundary day; and `not_sure` always gives `under3m`. | R7.1 | `ageband.prop.test.ts` |
| P-WH-9 | **Citation integrity (data test).** Every shipped rule and enabled Cited_Block has a `quote` string-equal to the `quote` of an entry in `docs/clinical/quotes.json` with `verified: true`, and the matching `sourceId`. Every block or rule whose quote is not Verified is `enabled: false`. | R5.2, R6.3, R7.3 | `citations.test.ts` |
| P-WH-10 | **Copy lint.** No catalog string contains a reassurance word, "likely", "unlikely", or a dose unit outside the `wh.unit.*` keys. No `en` string is missing for a key used in code. | R10.3, R1.3 | `copy.test.ts` |
| P-WH-11 | **Tap budget.** In the flow table, every P0 log has a path of at most 2 taps from home; every primary control is at least 56 px; and the only type that opens the keyboard is the note. Verified again in Playwright on the real screen. | R1.1, R1.5, R9.6 | `flows.prop.test.ts`, e2e |
| P-WH-12 | **Diaper counts.** `diaperCounts` equals a reference on any events; a "both" log counts once in each; voided events are excluded. | R8.1 | `diaper.prop.test.ts` |
| P-WH-13 | **Bottle amount is only recorded.** No view model or handoff text derived from a `wh.feed_bottle` event includes a comparison, target, or total goal word. (Data and lint test on view models.) | R1.3, R10.2 | `bottle.test.ts` |
| P-WH-14 | **Demo scenario is valid.** All scenario events validate against `eventTypes`; the `early-dose` moment gives `allowed: false` with `lastDose.caregiver = "Ma"`; no urgent Alert is open at any scripted moment; the scenario has no temperature event. Determinism: two runs give equal snapshots. | R11.1 to R11.4 | `scenario.test.ts` |
| P-WH-15 | **Help is always reachable.** On every route of the router table (home, tabs, sheets, handoff, About, first run, demo), the Get_Help_Now control is rendered. Example-based over the route list, plus Playwright. | R5.1 | `help.e2e.ts` |

Traceability: every requirement has at least one property or test. R9.1 and R9.3 are checked by the visual QA step and the copy lint. R12 is checked by the size check, Playwright with throttling, and axe.

## 12. Decisions

| Decision | Alternatives | Reason |
|---|---|---|
| One event type per feed or diaper kind | A `kind` field | Exact handoff counts with no core change. |
| Age band stored in the temperature event | Age gate in the rule engine | Works on the current skeleton; fails toward an alert. Replace when SK-REQ-4 lands. |
| °C only, in tenths | Allow °F with conversion | Conversion needs a rounding rule that invents a number. |
| English only | Add Bangla | The product spec has Bangla for Dengue Vigil only. |
| Fever rule on, wet-diaper rule off | Both on | The first has a Verified, single-bound quote. The second would give a verdict from an ambiguous quote. |
| Bottle unit text allowed as `wh.unit.*` | Ban all units | The caregiver needs to log what they measured. It is not a dose. Flagged for the clinical lane. |

2026-12-04 12:00 (Asia/Dhaka) | design 7, P-WH-2 | Presence drives the glow radius and opacity, not the ghost's opacity; the ghost is `ghost.svg`. | Koushik's decision 2026-12-04 (WH-REVISION.md section 4). | `apps/witching-hour/test/ui2-ghost.prop.test.ts`.
