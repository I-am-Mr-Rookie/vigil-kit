# Design: Dengue_Vigil (`/apps/dengue-vigil`)

Status: G1 draft by the dengue-vigil spec steward, 2026-12-03. It is written against the skeleton contract in `.kiro/specs/vigil-skeleton/design.md` (section 3). Requirement ids (R1..R18) refer to `requirements.md` in this folder.

## 1. Stack and boundaries

| Concern | Decision | Why |
|---|---|---|
| Language, build, UI | As the skeleton: TypeScript strict, Vite, Preact. No other runtime dependency. | One toolchain, 200 KB gz cap |
| Skeleton use | Only `@vigil/core`, `@vigil/core/ui`, `@vigil/core/pwa`, `@vigil/core/testing`. No import from `/apps/witching-hour`. | structure steering |
| App entry | `src/main.ts` calls `mountApp(config, root)` (3 lines). `src/config.ts` builds `AppConfig`. | skeleton 3.13 |
| Bangla font | One bundled subset font file (open license, recorded in `docs/THIRD-PARTY.md`), `font-display: swap`, served from the app's own origin. Latin text uses a system serif and sans stack. | R13.6, no remote fonts |
| Clinical data | `src/data/rules.ts`, `src/data/warningSigns.ts`, `src/data/citations.ts`, `src/data/copy.en.ts`, `src/data/copy.bn.ts`. Quote text is never typed here. `citations.ts` is generated from `docs/clinical/quotes.json` by `tools/gen-citations` (a dev script), so the quote string, source, locator and URL cannot drift. | clinical-safety, R17.1 |

Folder layout:

```
apps/dengue-vigil/
  src/main.ts config.ts
  src/data/        rules, warningSigns, citations (generated), copy.en, copy.bn, disabled.ts
  src/events/      eventTypes.ts, illnessDay.ts, criticalWatch.ts
  src/screens/     Home, Timeline, FeverBreaks, SignCheck, Urine, Vomit, Meds, Drinks, GoNow, ClinicCard, Family, Labs, About
  src/theme/       night.ts, day.ts, hourglass.tsx, lantern.tsx, icons.tsx
  src/scenario/    dayFourFeverBreaks.ts
  test/            unit, props, e2e specs (e2e run by the Guardrails harness)
  public/          manifest, icons, font
```

## 2. Event types (`EventTypeDef`, skeleton 3.3)

No free-text field exists. Ranges below are input sanity ranges, not clinical thresholds, and never raise an Alert.

| Type id | Fields | Used by |
|---|---|---|
| `illness_start` | `ageGroup` choice(`child`,`adult`) | R1, R2. `occurredAt` is the fever-start instant. Voiding it and logging a new one corrects the date. One effective `illness_start` per Watch (validate: reject a second). |
| `temperature` | `value` value (sanity 30.0 to 45.0 when unit C, 86.0 to 113.0 when F, tenths), `unit` choice(`C`,`F`) | R3.1 |
| `fever_break` | none | R3.2. Starts the Critical_Watch. |
| `sign_check` | `answers` checklist over the enabled warning-sign item ids, each answer `yes`, `no`, `unsure`; `anyYes` flag derived and stored | R4 |
| `urine` | none | R5 |
| `vomit` | `blood` flag | R6 |
| `drink` | `count` count(1 to 5) | R8 (P1) |
| `lab` | `kind` choice(`platelet`,`haematocrit`), `value` value | R11 (P2) |
| `core.plan`, `core.dose`, `core.void`, `core.ack`, `core.handoff` | skeleton | R7, undo, Alerts |

Notes: `sign_check.answers` is a checklist of the item ids that were enabled at logging time, so old checks stay readable when items are later enabled. No type has a weight, mg, mL or dose field (R1.3, R7.3).

Skeleton `checklist` kind answers are "any" or "all" on item ids; the three-state answer needs a gap request (section 8, SR-3). Workaround until it lands: store two checklists, `yesIds` and `unsureIds`; the rule tests `any` over each (two rules).

## 3. Derived behavior

### 3.1 Illness_Day and timeline (R2)

```ts
// src/events/illnessDay.ts (pure)
export function illnessDay(startAt: Instant, now: Instant): number | null;   // floor((now - start)/DAY) + 1, null if now < start
export function dayWindow(startAt: Instant, day: number): { from: Instant; to: Instant };
```

`DAY` is 86,400,000 ms and lives in `apps/dengue-vigil/src/data/constants.ts` (the skeleton must not hold it, vocabulary check). The timeline screen draws days 1 to 14 as tiles. A day tile in the cited window gets a hollow lantern shape and the text "typical watch day", never only a color.

Heightened-watch banner: skeleton `phase` rule anchored on `illness_start`:

```ts
{ id: "dv.window.who-3to7", kind: "phase", enabled: true, severity: "info",
  anchor: { type: "illness_start" },
  phases: [
    { id: "before", from: 0, to: DAYS(2) },                      // Illness_Day 1-2
    { id: "typical-critical", from: DAYS(2), to: DAYS(7), alertSeverity: "info" },   // day 3 to end of day 7
    { id: "after", from: DAYS(7), to: null } ],
  citation: Q006, messageKey: "dv.banner.window" }
```

Derivation note stored in data: Q-006 says around 3-7 days after the first sign; the earliest bound is day 3, so the banner starts at the start of Illness_Day 3 (anchor + 48 h) and ends at the end of Illness_Day 7. The `before` and `after` phases show no text (R2.4).

### 3.2 Critical_Watch (R3)

State is a pure function of events:

```ts
// src/events/criticalWatch.ts
export type CriticalWatch =
  | { status: "none" }
  | { status: "open"; openedAt: Instant; sinceMs: Duration; markers: { h24: boolean; h48: boolean }; lastCheckAt: Instant | null; nextCheckDueAt: Instant | null };
export function criticalWatchAt(events: readonly VigilEvent[], now: Instant, signCheckEveryMs: Duration | null): CriticalWatch;
```

Rules: `open` when the effective log has at least one `fever_break`; `openedAt` is the earliest effective one; there is no `closed` state. Voiding all `fever_break` events returns `none`. Markers come on only when Q-001 is enabled. Temperatures logged afterwards never change the state (R3.6).

Signature screen (`ScreenRegistry.signature`): an hourglass drawn in SVG whose upper chamber empties linearly over 48 h of elapsed time, then holds at "empty, keep watching" with a lantern that stays lit. Fixed shape marker, no color change at 24 h or 48 h (R14.3). Text under it: Q-005 verbatim, then the line "Keep watching until a clinician confirms recovery." Reduced motion: no sand animation, a static drawing with the elapsed text.

Check prompts: skeleton `elapsed` rule `dv.check.prompt` with `after: { kind: "caregiver", key: "signCheckEveryMs" }`, `event: sign_check`, severity `due`, citation Q-004. The caregiver picks the interval in a chooser with no preselected chip. Gap SR-1: the rule must also start from `fever_break`. Workaround: opening the Critical_Watch flow forces the first check (a `sign_check` is logged before the screen closes), so the elapsed rule always has an anchor.

### 3.3 Warning-sign check (R4)

`src/data/warningSigns.ts`:

```ts
export interface WarningSignItem {
  id: string; textKey: string;           // text in source language, status "source-verbatim"
  citation: CitationRef;                 // quote id with verified true, required
  enabled: boolean;                      // derived: false when the quote is not verified
}
```

At G1 only `persistent-vomiting` (Q-007) has a verified quote. The other WHO items (severe abdominal pain, rapid breathing, bleeding, restlessness, blood in vomit or stool, and so on from `BANGLA-DRAFT.md`) are listed in `src/data/disabled.ts` with the line `NEEDS-QUOTE`. Task DV-02 asks the clinical lane for one verified quote per item from S-001. Each becomes enabled in one data edit (R17.4). The generic item `something-else-worries-me` cites Q-003 and is always enabled.

Alert rule: skeleton `checklist`, `op: "any"`, `event: sign_check`, `itemIds` = enabled ids plus the generic id, severity `urgent`, message key `dv.alert.sign`, citation Q-003 (which lists the severe-symptom statement and covers "seek care immediately"); the specific item's own quote shows in WhyView through the `cause` events. "Unsure" is recorded as `unsureIds`; a second rule fires on it with the same citation.

### 3.4 Urine (R5)

Rule `dv.urine.gap` is `elapsed` on `urine` with `after: fixed` of the cited bound (candidate 4 h, from Q-017). **`enabled: false`** while Q-017 is unverified. The loader refuses `enabled: true` with an unverified quote (skeleton `loadRules`, `allowUnverified?: false`). The `Timer` primitive still renders time since the last `urine` with the label "record only, no alert" (message key `dv.urine.recordOnly`) when the rule is disabled. The numeric `4` does not appear in app code outside the rule data row, and the row stays a comment line until verified, so the app contains no unsourced hour value.

Timer start: no `urine` event means no timer and no alert (R5.4, R5.6), by the `elapsed` kind's semantics.

### 3.5 Vomiting (R6)

| Rule id | Kind | Parameters | Citation | Enabled |
|---|---|---|---|---|
| `dv.vomit.1h` | `count` | `event: vomit`, window 1 h, `gte`, n 3 | Q-007 (3 episodes in 1 hr) | yes |
| `dv.vomit.6h` | `count` | window 6 h, `gte`, n 4 | Q-007 (4 episodes in 6 hrs) | yes |
| `dv.vomit.blood` | `count` | `where blood equals true`, window 24 h, `gte`, n 1 | none verified | **no** (DISABLED-until-verified) |

Derivation note (in data): Q-007 is "Persistent vomiting (≥3 episodes in 1 hr. or ≥4 episodes in 6 hrs.)". Each bound is its own rule, so the earliest one fires first. Blood flag fallback: the Go_Now reasons builder includes any `vomit` with `blood: true` in the last 24 h as a reason, under the generic text from Q-003 and Q-008. This is computed in the app's `goNowReasons()` function, not as an Alert.

### 3.6 Medicines (R7)

Skeleton `core.plan` and Dose_Guard, unchanged. Plan screen headers say "from your prescription/label". Advice on what to avoid is rendered by `<AvoidAdvice />`, which renders nothing unless a rule row `dv.avoid.advice` is enabled with a verified citation (Q-020 at G1: not rendered).

### 3.7 Go_Now and reasons (R9)

```ts
// src/screens/goNow.ts (pure part)
export interface GoNowReason { kind: "alert" | "sign" | "blood"; ref: string; citation: Citation; at: Instant }
export function goNowReasons(snap: WatchSnapshot): readonly GoNowReason[];
export function emergencyNumbers(cfg: typeof EMERGENCY): readonly { label: string; tel: string; citation: Citation }[];
```

`goNowReasons` lists every urgent Alert with state open or acknowledged, every `unsure` or `yes` answer from the latest `sign_check`, and a blood flag within 24 h. `emergencyNumbers` returns only entries whose citation is verified. At G1 the array is empty, so the screen shows the text "Call your local emergency number" (message key `dv.go.localNumber`) and no `tel:` link. Go_Now is rendered through the skeleton `HelpButton` slot (`helpSlot`) in `AppShell`, so it is on every screen. It reads from the in-memory snapshot, so it works offline. The Go_Now route is precached and has no data fetch (open under 1 s, R9.4).

### 3.8 Clinic_Card (R10)

`buildClinicCard(snap, now, lang): ClinicCard` is a pure function that returns structured sections, each with `{ labelKey, valueText | rows, asOf }`. It reuses the core `buildHandoff` for Alerts and doses. Rendering produces (a) screen layout, (b) `renderClinicText()` plain text for copy and share, (c) a print stylesheet. English and Bangla appear side by side (two columns on wide, stacked on phone). Digits follow the digit style. The card has only sections of recorded facts and quoted Alerts (R10.3, R10.5). The longest urine gap in 24 h is a max over consecutive `urine` events and the span from the last urine to now.

### 3.9 Multi-patient (R12, P1)

Uses skeleton watches and `SK-71` switcher. App adds `overviewOrder(snaps)`: urgent Patients first, then by oldest open urgent Alert, then by Patient label, stable and score-free.

### 3.10 Labs (R11, P2)

`lab` events and a list screen. No rule, no threshold.

## 4. i18n (R13)

- Two catalogs, `bn` default. Every entry has `status`: `source-verbatim` (quotes, kept in the source language), `reviewed` (Koushik reviewed; none at G1), or `draft`.
- Every clinical Bangla key is `draft` and has `clinical: true`. `pendingReview` shows the "translation pending review" notice (in both languages).
- Quote entries exist once in English with `source-verbatim`; the Bangla column beside it is the draft from `BANGLA-DRAFT.md`.
- Copy lint (`tools/checks`): forbidden reassurance words, em dashes, any digit sequence in clinical keys that is not in an allowed-quote list, `mg`, `mL`, medicine names.
- Digit style toggle (skeleton). Bangla digits default in Bangla.

## 5. Theme and identity (R14, design-language)

| | Dengue Vigil | Witching Hour (for contrast) |
|---|---|---|
| Night palette | ink `#0E1424`, indigo `#1B2447`, bone text `#E6E0D2`, steel line `#7C8AB0`, urgent red `#E5484D` used only on Alerts and Go_Now | near-black, ember red and amber |
| Day palette | bone `#F1ECE0` background, ink text `#1A2038`, indigo accents | none |
| Type | a humanist serif for headings and numerals, a clear sans for body; Bangla bundled font; large tabular numerals | different pairing, set by the Witching Hour spec |
| Icons | thin-line lantern, hourglass, drop, moon phases; square-cornered tiles | rounded, candle and ghost |
| Motion | slow sand fall, lantern flicker at 4 s; none in reduced motion | ghost drift |
| Signature | the fever-breaks turn (section 3.2): when `fever_break` is logged, the home screen cross-fades from the day-count timeline to the hourglass watch, and the lantern lights | ghost timer |

Hex values are proposals; the contrast test (P-DV-11) is the authority and the theme adjusts to pass AA. Red appears nowhere except Alerts and Go_Now (a lint on the theme file checks that the red token is used only by `AlertBanner` and `GoNowButton`). Shapes for severity come from the skeleton (circle, triangle, octagon).

## 6. Disabled-until-verified register and Degraded_Mode (R17)

`src/data/disabled.ts` exports a typed list; a unit test asserts it equals the set of rows with `enabled: false` in the data files, so the register cannot drift.

| Item | Rule or screen | Needs | State at G1 | Fallback shown |
|---|---|---|---|---|
| Urine gap alert | `dv.urine.gap` | Q-017 | DISABLED | timer with "record only, no alert"; Go_Now and generic check still reachable |
| Blood-in-vomit alert | `dv.vomit.blood` | a verified blood quote | DISABLED | blood flag becomes a Go_Now reason (Q-003, Q-008) and a Clinic_Card line |
| Automatic Fever_Break | no rule exists | Q-020 | DISABLED | manual "The fever has come down" button |
| Medicines-to-avoid advice | `dv.avoid.advice` | Q-020 | DISABLED | nothing shown beyond the caregiver's own plan |
| Warning-sign items other than persistent vomiting | `warningSigns.ts` | one verified quote per item (DV-02) | DISABLED | enabled items plus "Something else worries me" |
| Emergency number 999 | `EMERGENCY[999]` | Q-023 | DISABLED | "Call your local emergency number", no digits |
| Health line 16263 | `EMERGENCY[16263]` | Q-022 | DISABLED | same |
| Official Bangla clinical text | catalog `bn` | Q-021 | all `draft` | draft notice |
| Fluid guidance quote | `dv.fluids.guidance` | a verified quote | DISABLED | no guidance, count only |
| Lab thresholds | none | verified quote | not planned | none |

Degraded_Mode is not a switch. It is the result of every UI piece reading "is there a verified, enabled rule or quote for me?" and rendering a generic block otherwise. The generic block always cites Q-003 and Q-008 and always shows Go_Now. The minimal P0 set (compression set) runs entirely on verified quotes: timeline (Q-006), Fever_Break and Critical_Watch (Q-001, Q-002, Q-005), warning-sign check (Q-007 plus generic Q-003), vomiting alerts (Q-007), urine timer as record only, Go_Now with the Clinic_Card, in both languages.

Build check `tools/checks/citations.mjs` (Guardrails lane, request SR-5): every `citation.quoteId` in an enabled rule or item resolves to `verified: true` in `docs/clinical/quotes.json`, and the quote string equals the data file string byte for byte (P-DV-6).

## 7. Correctness properties

Each property has one test file under `apps/dengue-vigil/test/props/`. 1,000 runs in `test:full`, fewer in fast mode. Arbitraries come from `@vigil/core/testing` plus `test/arb.ts` for app event types.

| Id | Property | Requirement ids | Test |
|---|---|---|---|
| P-DV-1 | **Illness_Day is elapsed-time only.** For any start and now with now >= start, `illnessDay` equals floor((now-start)/24 h)+1, is monotone in now, is 1 at start, and is unchanged when every event's `tzOffsetMin` and the display offset change. Null before start. | R1.1, R2.1 | `illness-day.prop.test.ts` |
| P-DV-2 | **Critical_Watch never closes by time and never says safe.** For any log and any times t1 <= t2, if the watch is `open` at t1 and no `core.void` targets a `fever_break`, it is `open` at t2. `status` has no `closed` value. For every message key rendered in the `open` state the catalog text contains none of the forbidden words. Temperatures logged after the break change nothing except the trend. | R3.2 to R3.7, R15.3 | `critical-watch.prop.test.ts` |
| P-DV-3 | **Vomiting rules match the reference model.** For any vomit log (with voids), the two `count` rules fire exactly when a naive scan finds 3 events in some 1 h window or 4 events in some 6 h window ending at `now`, and alert id, state and `firedAt` match the reference. A fourth vomit never closes an open Alert while its window holds. | R6.2, R6.4 | `vomit.prop.test.ts` |
| P-DV-4 | **Any yes or unsure opens Go_Now.** For any `sign_check` with at least one `yes` or `unsure` answer, `evaluate` has an urgent Alert, `goNowReasons` includes it, and the Clinic_Card lists the answer with its time. All-`no` produces no urgent Alert and no reassuring key. | R4.2, R4.3, R9.2, R10.1 | `sign-check.prop.test.ts` |
| P-DV-5 | **Urine timer semantics.** With the rule enabled in a test config: no `urine` event means no timer and no Alert; an Alert opens at exactly last + bound and not before; a later `urine` resolves it. With the rule as shipped (disabled): no urine Alert is ever produced and the record-only text is shown. | R5.2 to R5.6 | `urine.prop.test.ts` |
| P-DV-6 | **Nothing unverified ships enabled.** For the shipped `AppConfig`, every enabled rule, warning-sign item, banner and emergency number cites a quote id that is `verified: true` in `quotes.json`, with an identical quote string, source id and locator. Flipping any quote to `verified: false` in a copy of the data makes `loadRules` or the app config builder reject the config, or produces a config whose affected item is disabled, never an enabled one. | R17.1, R17.4 | `verified-only.prop.test.ts`, `tools/checks/citations.mjs` |
| P-DV-7 | **Degraded_Mode keeps the way out.** For any subset of quotes marked unverified (all subsets of the 9 disabled-register items, plus a random subset of verified quotes), the built app config still has Go_Now, the generic check item citing Q-003, and, when no emergency number is verified, the text "Call your local emergency number" with no digits. | R4.5, R9.3, R9.4, R17.2, R17.3 | `degraded.prop.test.ts` |
| P-DV-8 | **Go_Now and the card never drop an alert.** For any log and time, every open or acknowledged Alert appears in `goNowReasons`, in the Clinic_Card Alerts section, and in the card's plain text. | R9.2, R10.5 | `gonow-card.prop.test.ts` |
| P-DV-9 | **Clinic_Card is complete and uninterpreted.** For any log, the card has every field in R10.1 whose source events exist, with the correct last-urine time, longest gap, vomit counts (24 h, 6 h) and blood flag, matching a naive recomputation. No section text contains forbidden words, diagnosis words, or a risk word, in either language. Bangla and English sections have the same keys. | R10.1 to R10.4 | `clinic-card.prop.test.ts` |
| P-DV-10 | **Catalog completeness and draft flag.** `missingKeys` is empty. Every clinical `bn` key not marked `reviewed` or `source-verbatim` is `draft`. `pendingReview` is true iff a shown clinical key is `draft`. No catalog string holds a forbidden word, an em dash, a dose unit or a medicine name. | R13.2, R13.3, R13.5, R15.3 | `catalog.prop.test.ts` |
| P-DV-11 | **Theme contrast and red discipline.** Every text pair of the night and day themes passes `contrastReport` at AA. The urgent red token is referenced only by `AlertBanner` and `GoNowButton`. | R14.1 to R14.4 | `theme.test.ts` |
| P-DV-12 | **No dose data.** No event type, screen field or catalog key contains a dose unit or a weight field; the `core.plan` entry form has no default interval or maximum. Checked by schema walk plus the vocabulary check. | R1.3, R7.1, R7.3 | `no-dose.test.ts` |
| P-DV-13 | **Digit conversion round trip.** For any integer, Bangla digits and Western digits round-trip, and numbers inside quotes stay as in the source. | R13.4 | `digits.prop.test.ts` |
| P-DV-14 | **Overview order.** For any set of Patients, `overviewOrder` lists every Patient with an open urgent Alert before every Patient without one, is stable under input shuffles, and ties break by oldest open Alert then label. | R12.2, R12.4 | `overview.prop.test.ts` |
| P-DV-15 | **Scenario is deterministic and degrades.** Running `dayFourFeverBreaks` twice gives identical snapshots at each moment. With the shipped rules: the break moment shows an open Critical_Watch; the vomit moment has an urgent Alert (3 in 1 h); the urine moment shows record-only with no Alert; the end moment lists the vomit reason in Go_Now. With a config where Q-017 is enabled, the urine moment has an urgent Alert at exactly the cited bound. | R16.1 to R16.4, R16.6 | `scenario.test.ts` |
| P-DV-16 | **Rule evaluation scales.** Over 5,000 generated events with the shipped rules, `evaluate` takes under 100 ms on the CI reference runner. | R18.4 | `perf.test.ts` |
| P-DV-17 | **Fever-return keeps the watch.** For any log with a `fever_break` followed by any temperature events, `criticalWatchAt` is `open` with the same `openedAt`. | R3.6 | folded into `critical-watch.prop.test.ts` |

Traceability: requirement R_x -> property P-DV-n -> test file is also tracked in `tasks.md` column "Req / Prop".

End-to-end journeys (Playwright, owned by the Guardrails lane, run on local and live URLs, including offline and the network-silence assertion):

| Id | Journey | Requirement ids |
|---|---|---|
| E-DV-1 | First run in Bangla, create Patient, see Illness_Day | R1, R2, R13, R15 |
| E-DV-2 | Log temperatures, tap "The fever has come down", see the hourglass watch and Q-005 | R3 |
| E-DV-3 | Run the warning-sign check, answer "yes", land on Go_Now with the card | R4, R9, R10 |
| E-DV-4 | Log three vomits within the hour in demo, see the urgent Alert and "Why" quote | R6 |
| E-DV-5 | Switch to English and back, switch digits, see the draft notice | R13 |
| E-DV-6 | Go offline, open Go_Now from every screen, open under 1 s | R9, R18 |
| E-DV-7 | Open each demo moment link | R16 |
| E-DV-8 | Axe scan on each P0 screen in both languages and themes | R14, R18.5 |

## 8. Skeleton interface requests

Each is a gap or workaround against the skeleton contract (PR #2 content). The skeleton steward decides; workarounds keep the app unblocked.

| Id | Request | Why | Workaround if declined |
|---|---|---|---|
| SR-1 | `elapsed` rule `event` accepts a list of selectors (anchor on `fever_break` or `sign_check`) | Check prompt should start at the break | Opening the watch forces a first check (3.2) |
| SR-2 | `phase` rule anchored on `illness_start` yields `info`-severity banner Alerts that never need acknowledgement | Banner is not urgent | Render the banner from `PhaseState` only (no Alert) |
| SR-3 | `checklist` answers support three states (`yes`, `no`, `unsure`) and a rule on `any` of `yes` or `unsure` | R4.2 | Two checklist fields and two rules |
| SR-4 | `AppShell` `helpSlot` is rendered above any bottom navigation and stays at least 56 x 56 px; `HelpButton` accepts a `tone` token so it can be the red token | R9.1 | App-owned fixed element, one more e2e test |
| SR-5 | `tools/checks` citation check reads `docs/clinical/quotes.json` for `verified` state and compares the quote string, for both apps | R17.1 | App-local script `apps/dengue-vigil/tools` (duplicate) |
| SR-6 | `Timer` supports a "record only" label and no tint, and a `markers` list (hour offsets) | Q-001 markers, urine record-only | App-owned timer component |
| SR-7 | `Scenario.events` may reference an `illness_start` at a negative offset (before `startAt`), and `moments` may carry a `label` per language | Day 4 scenario starts with three days of history | Set `startAt` to day 1 and use `atOffsetMin` up to 4 days |
| SR-8 | `AppConfig.themes` selects day or night by the user, with a toggle in the shell, and the Playwright theme sweep reads the registered names | R14.2 | App toggle |
| SR-9 | `Catalog` entries support `ReviewStatus` per language and a `quoteId` link that the copy lint can check | R13.2 | Parallel map in `data/citations.ts` |
| SR-10 | `unsure` or `yes` answers in a check produce the urgent Alert through `checklist`; Alert `cause` lists the chosen item ids so WhyView shows each item's own quote | R4.6 | App-built reasons list |

## 9. Error handling

- Storage write failure: the skeleton surfaces `{ code: "storage" }`; the screen keeps the entry and says it was not saved. Go_Now still opens from the in-memory snapshot.
- A disabled rule is never an error. A rule with `enabled: true` and an unverified quote is a build error (P-DV-6).
- Corrupt import: the skeleton Bundle check refuses and reports.
- Clock moved backward: `illnessDay` returns null before start; the Critical_Watch uses `max(0, now - openedAt)`.

## 10. Decisions (reversible, logged to `docs/run/DECISIONS.md` by the conductor)

| Decision | Alternatives | Reason |
|---|---|---|
| Manual Fever_Break only | automatic detection from a temperature drop | No verified WHO definition (Q-020); inventing one is forbidden |
| 48 h of elapsed time for the hourglass | 24 h, a range band | Q-001 gives 24-48 h; the hourglass runs to the later end for display only, with both markers, and no alert depends on it |
| "Unsure" counts as "yes" | separate "unsure" prompt | Safest for users |
| Elapsed 24 h blocks for Illness_Day | calendar days | Time zone independence (P-SK-9) |
| Quote strings generated from `quotes.json` | typed in data files | Cannot drift from the audit |
| Bangla default with a visible English toggle | English default | R13.1 and the user group |
