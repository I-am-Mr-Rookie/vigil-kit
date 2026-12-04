# Requirements Document: UI v2

> Provenance: derived by Kiro (task UI2-02, 2026-12-03) from `docs/design/ui-v2/DESIGN-SPEC.md`, which Claude (Anthropic) drafted at Koushik's request and UI2-01 imported and disclosed in `docs/PROVENANCE.md`. The mockup PNGs and filmstrips are design references only. Nothing from them ships in a build.

## Introduction

UI v2 gives both apps a new frame and look on the shared skeleton: a floating dock with a separate urgent pill, sheets, an undo toast with a countdown ring, a top bar, and one character scene per app (Bati the lantern for Dengue Vigil, the ghost inside a night dial for Witching Hour). It adds home pages at `/` and moves each tool to its own route.

The authority for every number, token, string and motion is `docs/design/ui-v2/DESIGN-SPEC.md` ("DESIGN-SPEC"). Each requirement below cites its DESIGN-SPEC section and the PNG (in `docs/design/ui-v2/screens/`) or filmstrip (in `docs/design/ui-v2/motion/`) it comes from. Sizes are CSS px at a 390 px wide viewport unless stated. A 780 x 1688 PNG is a 390 x 844 phone, 720 x 1280 is 360 x 640, 2560 x 1600 is 1280 x 800 desktop. Files ending `-guide` show a dashed purple line at y = 384 (the top of the bottom 40% at 360 x 640); that line is not part of the design.

**Precedence** (DESIGN-SPEC section 0, rule 2): a verified quote or a steering rule beats DESIGN-SPEC; DESIGN-SPEC beats a PNG. Every disagreement is logged in `docs/run/DECISIONS.md`. Clinical text comes only from the registry (`docs/clinical/quotes.json` and the app catalogs), word for word; anything in a mockup that looks clinical is a placeholder for that registry text. The PNGs show sample data (Rahim, Ma, Sam, times, amounts); real screens show the user's data.

Priorities are the ones DESIGN-SPEC section 1 assigns. Where section 1 is silent, the priority follows the screen that needs the item, and that choice is logged in DECISIONS (2026-12-03 16:07). **P0** must be green on live by 2026-12-04 15:00; **P1** next; **P2** only if ahead. Everything ships before the G7 freeze, 2026-12-04 18:00 Asia/Dhaka.

The existing specs keep their rules. This spec adds presentation only. It never relaxes a clinical-safety rule, a dengue-vigil or witching-hour requirement, or a verified quote.

## Glossary

- **DESIGN-SPEC**: `docs/design/ui-v2/DESIGN-SPEC.md`.
- **DV**, **WH**: Dengue_Vigil and Witching_Hour, as in their specs.
- **Frame**: the SK-1 page frame. **Dock**: the SK-2 floating pill of 4 destinations. **Urgent_Pill**: the SK-3 control beside the Dock (DV "Go to hospital now", WH "Get help now"). **Sheet**: the SK-4 bottom sheet. **Toast**: the SK-5 undo toast. **Top_Bar**: the SK-8 top bar. **Breather**: the SK-9 screen after a completed action. **Loader**: the SK-10 character loader.
- **More_Sheet**: the Sheet that the Dock's More item opens.
- **Scene**: the DV room illustration (DESIGN-SPEC 5.1). **Ring**: the DV watch ring (5.2). **Arc**: the filled part of the Ring. **Spark**: the dot at the Arc tip. **Bati**: the DV lantern character (5.3). **Oil_Gauge**: the bar in Bati's base. **Timeline**: the DV stitched timeline (5.4).
- **Ghost**: the WH ghost (5.5). **Presence**: the Ghost's body fill opacity. **Dial**: the WH night dial (5.6). **Now_Hand**: the Dial's current-time hand.
- **Tool_Route**: DV `/watch/`, WH `/tonight/`. **Home_Page**: each app's `/`.
- **Complete_Check**: a `sign_check` event with `complete: true` (U2-R31).
- **Interval**: the caregiver's own warning-sign check interval (dengue-vigil R3.4), with no default.
- **Elapsed**: time since the unvoided Fever_Break, in hours.
- **Reduced_Motion**: `prefers-reduced-motion: reduce`.

## Requirements

### Requirement U2-R1: Nothing may become unreachable

**Priority:** P0 · DESIGN-SPEC section 1 · all PNGs with a Dock

**User Story:** As a caregiver who already uses the app, I want every action I know to stay where I can reach it while the new frame lands, so that a redesign never hides a log button or a setting.

#### Acceptance Criteria

1. WHILE a screen's redesign has not landed, THE Dock item or More_Sheet row for it SHALL open the existing screen inside the new frame (SK-1, SK-8, the Dock and the Urgent_Pill).
2. AT every merge to `main`, every existing log action, screen and setting SHALL be reachable in at most two taps from the Tool_Route.
3. THE QA lane SHALL check this list at each merge.
   - DV: temperature, urine, vomit, vomit with blood, fever break, warning-sign check, medicine dose and override, clinic card, patient picker and setup, handoff summary, transfer, settings (language, theme, digits, check interval), About and sources, demo.
   - WH: feed left, right, bottle, feed done, wet and dirty diaper, sleep starts, woke, crying, calm again, temperature, medicine dose and override, plan, handoff, transfer, birth date, About, demo.
4. THE shared e2e SHALL reach Settings, Handoff and Transfer through More (skeleton R11.6).
5. Screens with no mockup (first run, patient setup, patient picker, handoff, transfer, settings, About, "Why am I seeing this?", the add-plan form, the 7-day crying view, the WH temperature sheet, `/sources/`) SHALL keep their current structure and content and take the new tokens, fonts and SK components: the SK-8 Top_Bar, the SK-2 Dock with no item active, and the SK-3 Urgent_Pill (DESIGN-SPEC section 0, rule 5).

### Requirement U2-R2: Fallback and rollback

**Priority:** P0 · DESIGN-SPEC section 1

**User Story:** As the owner, I want a safe minimum decided in advance, so that judges always reach a working app.

#### Acceptance Criteria

1. IF P0 is not green on live by 2026-12-04 15:00, THEN THE release SHALL ship only the shared Dock, the Urgent_Pill, both Home_Pages and the routes, and park the rest in RUN-STATE.
2. THE release SHALL never deploy a red build. IF a deploy fails or live e2e goes red, THEN THE release SHALL roll back to the last green deploy and keep it live.
3. `/hospital/` and `/sources/` as standalone pages are P1. Go to hospital now SHALL stay reachable from every screen as a layer.

### Requirement U2-R3: Dengue Vigil colors

**Priority:** P0 · DESIGN-SPEC 3.1 · `dv-today.png`, `dv-today-night.png`, `dv-landing.png`

**User Story:** As a caregiver reading at noon or at 3 a.m., I want calm colors that stay readable, with red kept for danger only.

#### Acceptance Criteria

1. THE DV themes SHALL use exactly these tokens (hex):

| Token | Day | Night | Use |
|---|---|---|---|
| bg | `#F3F1E8` | `#10150F` | Page, the rounded sheet under the scene |
| surface | `#FFFDF6` | `#191F18` | Cards, dock, sheets |
| s2 | `#E7E4D6` | `#242B22` | Tracks, segmented track, icon tiles |
| line | `#DCD7C4` | `#2E362C` | Borders, dividers |
| line-strong | `#8F8872` | `#7A846F` | Secondary button border, grabber, dashed number circles |
| text | `#1B2119` | `#EAEDE3` | Text |
| muted | `#59604F` | `#A9B1A0` | Secondary text |
| accent | `#2B7350` | `#7CCB9F` | Primary buttons, links, active states |
| on-accent | `#F7FBF4` | `#10150F` | Text on accent |
| accent-tint | `#DCEBDD` | `#1F3328` | Active dock item, done day dots |
| thread | `#2B7350` | `#7CCB9F` | Filled kantha stitches |
| stitch | `#B5AE97` | `#56604F` | Unfilled kantha stitches, ring track (decorative) |
| gold | `#D9A23A` | `#E8BE62` | Decorative stitch lines |
| due | `#D9A23A` | `#E8BE62` | Due triangle fill |
| due-text | `#875800` | `#E8BE62` | Due words |
| due-tint | `#F7E8C6` | `#33291A` | Due alert background |
| urgent | `#B3261E` | `#FF8A7E` | Go to hospital now, urgent marks |
| urgent-text | `#B3261E` | `#FF8A7E` | Urgent words |
| on-urgent | `#FFF6F4` | `#1F0A07` | Text on urgent |
| urgent-tint | `#F7E1DD` | `#3A1A16` | Urgent alert background |
| toast / on-toast / toast-btn | `#1B2119` / `#F3F1E8` / `#2F382C` | `#EAEDE3` / `#10150F` / `#CBD2C4` | Undo toast |
| scrim | `rgba(27,33,25,.42)` | `rgba(0,0,0,.55)` | Behind sheets |
| dock / dock-on | `#FFFDF6` / `#DCEBDD` | `#191F18` / `#1F3328` | Dock pill, active item |
| shadow | `0 1px 2px rgba(27,33,25,.05), 0 8px 22px rgba(27,33,25,.06)` | none | Cards (day only) |
| dock-shadow | `0 10px 28px rgba(27,33,25,.16)` | `0 10px 28px rgba(0,0,0,.5)` | Dock and urgent pill |

2. THE DV SHALL use one category color per record type, always with an icon and a word:

| Category | Day text / tile | Night text / tile | Icon |
|---|---|---|---|
| Temperature (apricot) | `#96480F` / `#FCE5CE` | `#F5B27A` / `#3A2716` | thermometer |
| Urine (sky) | `#22678A` / `#DDEEF6` | `#8DCBE6` / `#17303C` | droplet |
| Vomit (lilac) | `#5E4590` / `#ECE4F5` | `#C7B3F0` / `#2B2340` | bowl |
| Medicine (mint) | `#22704B` / `#DFEFE2` | `#8FD6AE` / `#1B3327` | capsule |
| Warning-sign check (butter) | `#875800` / `#F7E8C6` | `#E8BE62` / `#33291A` | shield with check |

3. THE data test SHALL re-check every pair with the WCAG 2.2 relative-luminance formula. Body text needs 4.5:1; large text and UI marks need 3:1. The listed ratios (day / night) are: text on bg 14.5 / 15.6 · muted on bg 5.8 / 8.3 · muted on surface 6.4 / 7.6 · accent text on bg 5.1 / 9.6 · on-accent on accent 5.5 / 9.6 · due-text on due-tint 5.1 / 7.5 (night: text on due-tint 12.0) · urgent-text on bg 5.8 / 8.1 · on-urgent on urgent 6.1 / 8.3 · on-toast on toast 14.5 / 15.6 · line-strong on bg 3.1 / 4.7 · thread on bg 5.1 / 9.6 · category text on its tile: temperature 5.3 / 7.8, urine 5.2 / 7.8, vomit 6.2 / 7.9, medicine 5.0 / 8.0, check 5.1 / 8.1 · text on any category tile at least 13.3 / 11.6.
4. `stitch` on bg (2.0 day, 2.8 night) is decorative only. Meaning SHALL be carried by the `thread` fill (5.1 / 9.6), the now dot and the text labels, never by the track.
5. Urgent red SHALL appear only on: the DV Urgent_Pill, the DV-S9 header and its reasons border, urgent alerts, the small hospital icon before "If in doubt, go to hospital now", and the WH Get help pill and WH-S7 marks. Nowhere else, in either theme. A "Yes" answer in the check SHALL NOT turn red; it opens DV-S9 at once.
6. No pure white (#FFFFFF) SHALL appear in Witching Hour. In Dengue Vigil day it is allowed only for the tokens card, hero, tab, btnInk, redInk and cut (DV revision R2, Koushik 2026-12-03).

### Requirement U2-R3a: Dengue Vigil revision R2

**Priority:** P0 ? Koushik's decision 2026-12-03 ? `docs/design/ui-v2/DV-REVISION.md`

1. For Dengue Vigil, DV-REVISION.md SHALL override these where they conflict: U2-R3.1 to U2-R3.4 (tokens and contrast pairs), U2-R4 (type: Figtree, Newsreader italic for quotes, Noto Sans Bengali), U2-R9.1, U2-R9.2 and U2-R10.2 (DV uses dock placement `above`: the hospital pill is 56 tall, centred above the tab bar, both languages kept), U2-R18 (the room scene is dropped), and U2-R19 to U2-R21 (ring, Bati and timeline as drawn in DV-REVISION 4 and 5).
2. THE Oil_Gauge and P-U2-3 are retired. dengue-vigil R14.3 SHALL be carried by the elapsed number, the timeline and the ring arc.
3. Unchanged: every clinical rule and verified quote, dengue-vigil R9.6, check 12.4, and P-U2-1, P-U2-2, P-U2-4, P-U2-8, P-U2-9, P-U2-10 and P-U2-19.

### Requirement U2-R4: Dengue Vigil type

**Priority:** P0 · DESIGN-SPEC 3.2 · `dv-today-bn.png`, `dv-landing.png`

**User Story:** As a Bangla reader, I want headings and numbers in a friendly, legible face that does not jitter as it ticks.

#### Acceptance Criteria

1. THE DV SHALL use Latin Baloo 2 (variable, `wght` 400 to 800), Bangla display Baloo Da 2 (variable, `wght` 400 to 800) and Bangla body Noto Sans Bengali (variable, `wght` 100 to 900; use 500 to 800). All three are OFL-1.1.
2. THE fonts SHALL be bundled through npm Fontsource packages (`@fontsource-variable/baloo-2`, `@fontsource-variable/baloo-da-2`, `@fontsource-variable/noto-sans-bengali`), one woff2 per needed subset, precached, with no package CSS. Each package name and license SHALL be verified on npm before adding. IF one does not exist, THEN the woff2 SHALL be self-hosted from the google/fonts repository and the choice logged. `docs/THIRD-PARTY.md` SHALL be updated and the old DV font packages removed.
3. Baloo Da 2 SHALL be used for Bangla in H1, H2, buttons, the big elapsed number, tile values, the wordmark and the Urgent_Pill's main line. Noto Sans Bengali SHALL be used for all other Bangla (body, small text, citations, Bangla lines under English items, card labels, the pill's small second line, chips, dock labels).
4. Every number that updates while on screen (DV elapsed time, WH timers) SHALL draw each Bangla digit in its own fixed-width box: width 0.62 em, centered. Latin digits SHALL use `font-variant-numeric: tabular-nums`. (Measured: in Baloo Da 2, ৮৮:৮৮ is 22 px wider than ১১:১১ at 44 px.)
5. THE type scale SHALL be:

| Role | Latin size / line / weight | Bangla |
|---|---|---|
| Home hero | 38 / 1.02 / 800, tracking -0.02em; desktop 64 | Baloo Da 2 21 / 1.45 / 700 |
| Elapsed number | 50 / 0.9 / 800, units 24 / 800 | Baloo Da 2 46, units 22 |
| H1 | 30 / 1.1 / 800 | Baloo Da 2 28 / 1.3 |
| H2 | 20 / 1.2 / 800 | Baloo Da 2 20 / 1.35 |
| Body | 16 / 1.5 / 500 | Noto 16 / 1.6 |
| Item label (check) | 17.5 / 1.2 / 700 | Noto 14 / 1.45 / 600 under it |
| Small | 13.5 to 14 / 1.4 | Noto 13.5 / 1.45 |
| Citation | 12.5 / 1.35, `muted` | Noto 12.5 / 1.45 |
| Eyebrow | 12 / 700, uppercase, tracking 0.07em | Noto 13 / 600, no case change, no tracking |
| Dock label | 11.5 / 600 | Noto 11.5 / 600 |
| Button | 16 / 700 | Baloo Da 2 16 / 700, line height 1.45 |

6. Bangla text SHALL have no letter-spacing, no uppercase, real weights only (`font-synthesis: none`), line height at least 1.45 for one-line components and 1.6 for body, no truncation inside a grapheme cluster (use `Intl.Segmenter`), and no underline on Bangla link text (links marked with color and an icon instead).

### Requirement U2-R5: Shape, space, kantha stitch and icons

**Priority:** P0 · DESIGN-SPEC 3.3 · all screens

**User Story:** As a caregiver, I want one consistent shape language, so that the app feels like one calm object.

#### Acceptance Criteria

1. Radii SHALL be: sheet top 28 (DV scene sheet 30), Dock and Urgent_Pill 34, cards 24, tiles 22, answer buttons 18, chips and buttons 999, alerts 20, icon tiles 14.
2. Spacing SHALL use the scale 4, 6, 8, 10, 12, 14, 16, 18, 22, 24, 32. Page gutter 16 (12 at 360 px).
3. THE kantha stitch SHALL be a dashed stroke, dash 7 and gap 6 for lines, and a 1.5 px dashed inner border 4 px inside tiles and cards at 30% opacity of the tile's text color. It marks DV's Ring track, the Timeline, the scene-sheet top edge (gold, 2 px, 80% opacity), quote rules (3 px gold), card inner borders (gold, 55%) and the check progress.
4. Icons SHALL be on a 24 grid, 1.8 stroke, round caps, drawn by Kiro as inline SVG: today, check (shield with tick), log (rounded plus), more (three dots), hospital (house with cross), phone, card, capsule, thermometer, droplet, bowl, clock, handoff (two arrows), send, gear, book, moon, person, plus, tick, back, chevron, bottle, breast left, breast right, diaper, sleep, cry, help (triangle with mark), list, install, offline.
5. Icons and artwork SHALL be drawn from the geometry in DESIGN-SPEC section 5, matching size, shape, colors and meaning, and SHALL NOT be traced from the PNGs (section 0, rule 3).

### Requirement U2-R6: Dengue Vigil themes and Auto

**Priority:** P0 · DESIGN-SPEC 3.4 · `dv-today.png`, `dv-today-night.png`

**User Story:** As a caregiver, I want the screen to dim itself at night without my asking.

#### Acceptance Criteria

1. Day and night SHALL share one layout; only tokens and the Scene change.
2. More, then Settings, SHALL offer **Day / Night / Auto**, with Auto as the default.
3. WHILE the choice is Auto, THE DV SHALL use night WHEN `prefers-color-scheme: dark` OR the local time is from 18:00 up to 06:00, and day otherwise.
4. THE DV SHALL re-evaluate Auto every minute and on visibility change.
5. WHEN the theme changes, THE DV SHALL crossfade over 400 ms, or swap instantly under Reduced_Motion.

### Requirement U2-R7: Witching Hour look

**Priority:** P0 for the home page, Tonight, the dial, the ghost and the themes; P1 and P2 for the other screens. WH-REVISION sections 1 to 3 and 7. `wh-tonight.png`, `wh-landing.png`

**User Story:** As a parent at 3 a.m., I want a calm, dim face and marks that tell feeds, diapers and sleep apart at a glance, always with a word.

#### Acceptance Criteria

1. THE WH SHALL use Figtree (the DV package) for all UI text, Newsreader italic (the DV package) for NHS and RCH quotes only, and Fredoka 600 (`@fontsource-variable/fredoka`, OFL-1.1) only for the big elapsed numbers. `@fontsource-variable/fraunces` and `@fontsource-variable/plus-jakarta-sans` SHALL be removed from the app and from `docs/THIRD-PARTY.md`.
2. THE WH tokens SHALL be the DV night and DV day tokens (DV-REVISION section 1, including `red`, `redSoft` and `redInk`), with the WH grey line `#9B9BA1` at night and `#77777D` by day, plus the extra WH tokens of WH-REVISION section 1 (candle, cream, eye, hl, cheek, feed, diaper, sleep, feedText, edge, mob, warnLine, warnInk, glowA, hero). The brown candlelit palette is removed.
3. THE WH SHALL offer the DV theme picker in Settings (Automatic, Day, Night). Automatic means night from 6 pm to 6 am and day otherwise. Night SHALL be the default.
4. THE feed, diaper and sleep colors SHALL appear only on dial marks, the legend and icon circles holding an ink icon. They SHALL NOT be large fills or text on a light background. Feed-colored caps text on day cards SHALL use `feedText` `#A25A1A`.
5. THE data test SHALL confirm the DV pairs for WH (ink on page, card, chip, tabOn; ink2 on page, card and hero; btnInk on btn; white on red; redInk on redSoft), and add: feedText on card (day) 5.23; ink on feed, diaper and sleep 10.33, 10.80 and 8.70; feed on card (night) 9.54.
6. `#FFFFFF` SHALL be allowed in WH day on the same terms as DV day (card, hero, dock, button ink, text on red, edge).
7. Type SHALL follow WH-REVISION section 2: page title 32/800 lowercase with a period; big number Fredoka 48/600 (40 at 360), units 24/500; caps label 12/700 tracking 0.16em; second line 13.5; tile label 14/600 (12.5 at 360).
### Requirement U2-R8: SK-1 Page frame

**Priority:** P0 · DESIGN-SPEC SK-1 · all PNGs

**User Story:** As a caregiver, I want one scroll and nothing hidden behind the dock.

#### Acceptance Criteria

1. THE Frame SHALL have one scroll region, the whole page, and no horizontal scroll at 360 px.
2. Gutter SHALL be 16 (12 below 380 px). Gap between blocks 12.
3. Bottom padding SHALL be 120 plus `env(safe-area-inset-bottom)`, so content clears the Dock.
4. Minimum width SHALL be 360. Phone layout up to 600 px; above that, U2-R58 and U2-R25 apply.

### Requirement U2-R9: SK-2 Dock

**Priority:** P0 · DESIGN-SPEC SK-2 · `dv-today.png`, `dv-today-s.png`, `wh-tonight.png`, `wh-tonight-s.png`

**User Story:** As a tired caregiver, I want four big destinations in reach of my thumb.

#### Acceptance Criteria

1. THE Dock SHALL be fixed: left and right 12, bottom 14, plus safe-area insets. At 360 x 640: left and right 10, bottom 10.
2. THE pill SHALL be 68 tall (60 at 360 x 640), radius 34 (30), background `dock`, 1 px `line` border, `dock-shadow`, with an 8 px gap (6 at 360) to the Urgent_Pill.
3. THE Dock SHALL have exactly 4 evenly spaced items. DV: Today, Check, Log, More (Bangla: আজ, লক্ষণ, লিখুন, আরও). WH: Tonight, Night, Medicine, More.
4. Each item SHALL have a hit area of at least 48 wide x 56 tall (48 x 52 at 360 x 640), icon 22, label 11.5, a 3 px gap, one line, never truncated. At 360 x 640 the pill padding is 4, the DV Urgent_Pill drops its icon (min-width 124) and the WH pill is min-width 112, so each item gets at least 48.
5. THE active item SHALL have a pill behind it, `dock-on`, radius 28, `text` color, `aria-current="page"`. Inactive items are `muted`.
6. WHEN More is tapped, THE Dock SHALL open the More_Sheet (SK-4); More is not a page.
7. THE Dock SHALL be a `nav` with `aria-label` "Main".

### Requirement U2-R10: SK-3 Urgent pill

**Priority:** P0 · DESIGN-SPEC SK-3 · `dv-today.png`, `dv-today-bn.png`, `dv-today-s.png`, `dv-go.png`, `wh-tonight.png`, `wh-help.png`

**User Story:** As a caregiver who sees danger, I want one control, always in the same place, that takes me to help.

#### Acceptance Criteria

1. THE Urgent_Pill SHALL be present on every tool screen, every Sheet (above the scrim), first run, About, the demo and the Home_Pages.
2. DV: height 68 (60 at 360), radius 34, min-width 150 (142 at 360), padding 0 12 0 11, filled `urgent`. Content: hospital icon 22, then two stacked lines with a 1 px gap.
   - Line 1, in the language in use: "Go to hospital now" (Baloo 2 13.5/800, line height 1.08, wraps to two lines at max-width 96) or "এখনই হাসপাতালে যান" (Baloo Da 2).
   - Line 2, in the other language, smaller: Noto Sans Bengali 10.5/600 "এখনই হাসপাতালে যান", or Baloo 2 10.5/600 "Go to hospital now". This meets dengue-vigil R9.6.
   - Below 380 px wide: no icon, min-width 124, padding 0 10.
   - WHEN tapped, it SHALL open DV-S9 with T4.
3. WH: height 68, radius 34, min-width 118, `surface` fill, 2 px inside ring `urgent`, `urgent-text` "Get help / now" 14/600 with the help icon. WHILE an urgent alert is open, or on WH-S7 itself, the fill SHALL be `urgent-tint`. WHEN tapped, it SHALL open WH-S7.
4. THE Urgent_Pill SHALL open in one tap, offline, within 1 second, and SHALL never be covered by a Sheet or scrim (z-order above Sheets).
5. THE help slot SHALL be the Urgent_Pill, beside the Dock pill, at least 56 x 56 (skeleton R16.6).

### Requirement U2-R11: SK-4 Sheet

**Priority:** P0 · DESIGN-SPEC SK-4 · `dv-more.png`, `dv-watch-open.png`, `dv-temp.png`, `wh-more.png`, `wh-bottle.png`, `film-T5.png`

**User Story:** As a caregiver, I want quick choices to rise from the bottom without losing my place or my urgent button.

#### Acceptance Criteria

1. THE Sheet SHALL be a bottom sheet, top radius 28, padding 10 top, 18 sides, 104 bottom, so the Dock stays visible below it.
2. THE grabber SHALL be 40 x 5, radius 3, `line-strong`.
3. THE Sheet header SHALL be a 44 x 44 icon tile (radius 14) in the category's tile and text colors, then H2 and a small line, then any segmented control right-aligned.
4. THE scrim (`scrim`) SHALL cover content only. The Dock and Urgent_Pill stay above it and stay usable.
5. THE Sheet SHALL close on scrim tap, Back and swipe down. Focus SHALL move into the Sheet and back to the opener.
6. THE Sheet SHALL open with T5 (U2-R50).

### Requirement U2-R12: SK-5 Undo toast

**Priority:** P0 · DESIGN-SPEC SK-5 · `dv-log.png`, `wh-feeding.png`, `film-T6.png`

**User Story:** As a caregiver who tapped the wrong tile, I want to see how long I have to undo it.

#### Acceptance Criteria

1. THE Toast SHALL float at left and right 24, bottom 96, height 52, radius 26, `toast` background, `on-toast` text 14 (bold for the event name).
2. On the left THE Toast SHALL show a 30 x 30 countdown ring: a circle of radius 12.5 and stroke 2.5. Track `on-toast` at 20%. The arc is accent (DV night `#7CCB9F`, DV day uses `#7CCB9F` on the dark toast, WH `#B5651D` on the light toast). It starts full at 12 o'clock and drains clockwise, linearly, over the existing undo window; the window SHALL NOT change. Inside, a tick, stroke 2.2.
3. Text SHALL be "**{event}** logged, {time}" (DV) or "**{event}** started, {time}" for feeds (WH).
4. On the right, an Undo button, 40 tall, radius 20, `toast-btn`.
5. THE app SHALL show one Toast at a time; a new log replaces it. The Toast is `role="status"`.

### Requirement U2-R13: SK-6 Buttons, chips, rows, segmented control, fields

**Priority:** P0 · DESIGN-SPEC SK-6 · `dv-today.png`, `dv-more.png`, `dv-watch-open.png`, `dv-temp.png`

**User Story:** As a caregiver, I want every control to look like what it does and be big enough to hit.

#### Acceptance Criteria

1. Primary button: 56 tall (64 on WH-S4), radius 999, `accent` fill, `on-accent` 16/700, 20 px icon left of the label.
2. Disabled primary: `s2` fill, `muted` text, `aria-disabled="true"`; it turns enabled with a 200 ms color fade (M6).
3. Secondary: transparent (on DV sub-screens, `surface`), 1.5 px inside border `line-strong`, `text` color.
4. Chip: 40 tall (48 hit), radius 999, `surface`, 1 px `line`, 14/600, 16 px icon. On the Scene, chips are "glass": `surface` at 84% opacity with a 6 px backdrop blur.
5. Segmented control: track `s2`, radius 999, padding 4, items 36 tall inside a 44 track. The selected item is `surface` with a small shadow and `aria-pressed`.
6. Row (More sheets): 60 tall, 40 x 40 icon tile radius 12 (category colors where they apply, else `s2`), title 16/600, subtitle 13 `muted`, chevron 18, 1 px divider.
7. "When" row: 4 equal pills, 48 tall, radius 24, 1.5 px `line` border on `bg`. Selected: `text` fill, `bg` text. Options: Now (default), 5 min, 15 min, 30 min (existing keys `wh.when.*`; DV uses the same four).
8. Interval chips (DV check interval): the existing choices 30 min, 60 min, 2 h, 3 h, 4 h as a "When"-style row (48 tall, radius 24). None SHALL be preselected (dengue-vigil R3.4: no default). A chosen chip fills `text`. This keeps the existing `INTERVAL_CHOICES_MIN` and needs no typing.

### Requirement U2-R14: SK-7 Alerts and severity marks

**Priority:** P0 · DESIGN-SPEC SK-7 · `dv-go.png`, `dv-meds.png`, `wh-medicine.png`

**User Story:** As a caregiver, I want to tell urgent from due at a glance, without relying on color.

#### Acceptance Criteria

1. Every alert SHALL show a shape plus a word: urgent = filled square 10 px; due = triangle 12 x 10; note = filled circle 10 px. Word 12/800 uppercase in English; Bangla no case and no tracking.
2. Card: radius 20, padding 14 x 16. Urgent: `urgent-tint` (on DV-S9: `surface` with a 2 px `urgent` border). Due: `due-tint` (WH: plus a 1.5 px dashed `due` border). Note: `surface` with `line` border, or `c-check-bg` for the dengue-vigil R4.4 closing prompt.
3. Order SHALL be urgent, then due, above main content; notes below.
4. Alerts SHALL never say "safe", "normal" or "nothing to worry about".

### Requirement U2-R15: SK-8 Top bar

**Priority:** P0 · DESIGN-SPEC SK-8 · `dv-today.png`, `dv-check.png`, `dv-card.png`, `wh-tonight.png`, `wh-tonight-s.png`

**User Story:** As a caregiver, I want to know which app and which person I am looking at, and how to go back.

#### Acceptance Criteria

1. Height 60 plus `safe-area-inset-top`; 52 at 360 x 640. It scrolls away.
2. Left: the wordmark. DV: a 24 px ring mark (two arcs, `#2B7350` at 20% and 100%), then "Dengue Vigil" Baloo 2 19/800 or "ডেঙ্গু ভিজিল" Baloo Da 2. WH: a 22 x 26 ghost, then "Witching Hour" Fredoka 20/600.
3. Right: DV language switch (segmented বাংলা / EN); WH baby chip "Baby · {age}".
4. On sub-screens a Back chip SHALL replace the wordmark, labeled with where it goes ("Today", "Back", "More").
5. On the DV Scene and the WH Dial, the Top_Bar SHALL float over the illustration (`position:absolute`), with glass chips.

### Requirement U2-R16: SK-9 Breather screen

**Priority:** P1 · DESIGN-SPEC SK-9 · `dv-check-saved.png`, `film-T3.png`

**User Story:** As a caregiver who finished a check, I want a calm moment that tells me it was saved and what to do if things change.

#### Acceptance Criteria

1. THE Breather SHALL show the character first, then words, then up to three badges, and one primary button "Back to Today". The Dock stays.
2. THE Breather SHALL never appear after any "Yes" or "Not sure" answer.
3. Layout and motion follow DV-S7c (U2-R33) and T3 (U2-R50).

### Requirement U2-R17: SK-10 Character loader

**Priority:** P2 (not assigned in DESIGN-SPEC section 1; logged) · DESIGN-SPEC SK-10 (M11)

**User Story:** As a caregiver opening the app offline, I want a sign of life while it loads.

#### Acceptance Criteria

1. WHILE the app shell loads offline, or a save takes more than 300 ms, THE app SHALL show a 72 x 72 rounded square (radius 22, `surface`) in the center with only the character's two eyes (DV: Bati's eyes; WH: the Ghost's eyes).
2. THE pupils SHALL look left for 600 ms, then right for 600 ms, repeating.
3. Under Reduced_Motion THE eyes SHALL be still, with the text "Loading" under them.

### Requirement U2-R18: DV room scene

**Priority:** P0 · DESIGN-SPEC 5.1 · `dv-today.png`, `dv-today-night.png`, `dv-today-s.png`

**User Story:** As a family in Bangladesh, I want the screen to look like our own window at night, so that the watch feels like ours.

#### Acceptance Criteria

1. THE Scene SHALL be inline SVG, 390 x 380 at top 0, viewBox `0 0 390 380` (360 x 640: scaled to 360 x 270, `preserveAspectRatio="none"`).
2. Parts (day / night):

| Part | Day | Night |
|---|---|---|
| Wall | vertical gradient `#F6E6CF` to `#EFD9BA` | `#1B1A16` to `#14130F` |
| Window frame | rect x85 y84 w220 h196 r10, `#7A5A3A` | `#3A2E22` |
| Sky | rect x95 y94 w200 h176 r6, gradient `#BFE3EA` to `#FCE7C4` | `#0C1530` to `#1D2A4A` |
| Sun / moon | sun: circle (252,138) r20 `#FFD98A` plus halo r32 at 30% | crescent: circle (252,138) r16 `#F6E7B8` minus circle (245,132) r16 in sky color; 4 stars r1.2 to 1.6 `#F6E7B8` at (125,122), (160,162), (272,200), (215,114) |
| Hills | two hill paths across the window bottom, `#9FCDAE` and `#7DB890` | `#16231F` and `#111C18` |
| Mullions | cross at x195 and y182, stroke 5, frame color | same |
| Net curtains | two drapes from the top corners to y≈314, filled with a 45 degree mesh pattern (6 px cell, 0.7 px lines, `#FFFDF6` at 60%) plus a 22% wash; a 2 px edge line at 70% | mesh `#FFF2D0` at 35%, wash `#FFE2A6` at 5%, no edge line |
| Curtain rod stitch | line y6 across, `#D9A23A`, 2 px, dash 7 gap 6, 75% | `#E8BE62`, 50% |
| Sill | rect x60 y290 w270 h16 r8, `#C9A577` | `#3A2E22` |

3. THE Scene SHALL be decorative (`aria-hidden`).

### Requirement U2-R19: DV watch ring

**Priority:** P0 · DESIGN-SPEC 5.2 · `dv-today.png`, `dv-today-bn.png`, `dv-today-night.png`, `dv-today-before.png`

**User Story:** As a caregiver, I want to see at a glance how much of my own check interval has passed.

#### Acceptance Criteria

1. Box 240 x 240 at left 75, top 104 (360 x 640: 190 x 190 at left 85, top 76). Center (195, 224).
2. Glow: circle r118, radial gradient `#FFD27A` 75% at the center, `#FFC768` 22% at 45%, 0% at the edge.
3. Track: circle r100, stroke `stitch`, 3 px (3.5 at 360), dash 8 gap 7.
4. Arc: circle r100, stroke 13 (15 at 360), round cap, starting at 12 o'clock and running clockwise. Day gradient diagonal `#F5B342` to `#2B7350` (55%) to `#2F8F8A`; night `#FFD27A` to `#7CCB9F` to `#6FC2C6`.
5. THE Arc SHALL measure `arc = min(1, minutesSinceLastCheck / intervalMinutes)`, where the last check is the latest Complete_Check since the watch opened; IF there is none, THEN it is measured from the watch start. Example: interval 60 min, last check 8:42 pm, now 9:24 pm gives 42 / 60 = 0.70, so the Arc covers 70%, and the card says "Next warning-sign check in 18 min".
6. WHEN the Arc reaches 1 (check due), it SHALL stay full, and the next-check card SHALL switch to the due state (DV-S5). The Arc's colors SHALL NOT change.
7. Spark (day theme only): a 24 px dot riding the Arc tip, circle r5 `#F5B342` plus a halo r10 `#FFD27A` at 50%, at `x = 195 + 100 sin(2π arc)`, `y = 224 − 100 cos(2π arc)`. Example: arc 0.70 gives (100, 255).
8. Before the watch opens (DV-S3): track only, no Arc, no glow, no Spark.
9. WHILE the watch is open with no Interval chosen (also older records and any demo without one): track and glow, no Arc, no Spark. The next-check card reads "Choose how often to check" with the five interval chips inside it (none selected). The primary "Check warning signs now" still shows.
10. THE Arc SHALL never show 24 h or 48 h and SHALL never complete the watch.

### Requirement U2-R20: Bati, the lantern

**Priority:** P0 · DESIGN-SPEC 5.3 · `dv-today.png`, `dv-today-before.png`, `dv-today-bn.png`, `dv-check-saved.png`

**User Story:** As a caregiver, I want the lantern's oil to show how long the watch has burned, without ever looking finished.

#### Acceptance Criteria

1. ViewBox `0 0 112 150`. Size 104 x 139 at left 143, top 158 (centered in the Ring); 72 x 96 at 360 x 640; 34 x 46 in the next-check card; 108 x 145 on the Breather.
2. Parts:

| Part | Geometry | Color |
|---|---|---|
| Handle | arc from (34,22) up and over to (78,22), stroke 6, round | `#1F5A40` |
| Cap | rect x30 y20 w52 h14 r6; brim polygon (22,36) (90,36) (86,46) (26,46) | `#1F5A40`, brim `#2B7350` |
| Glass | rect x20 y44 w72 h72 r30 | `#FFF3D1` |
| Guard wires | lines x24 and x88 from y60 to y100, stroke 5 | `#1F5A40` |
| Flame | teardrop from (56,52) to a 22 wide base centered at (56,73); inner teardrop half size from (56,63) | `#F7A43B`, inner `#FFE08A` |
| Eyes | circles r4.3 at (44,93) and (68,93); highlights r1.4 at (45.5,91.5) and (69.5,91.5) | `#1B2119`, highlights `#FFF8E7` |
| Smile | arc (50,101) to (62,101) dipping 3, stroke 2.6 | `#1B2119` |
| Cheeks | ellipses 5 x 3 at (35.5,101) and (76.5,101) | `#F4B3A2` |
| Base | polygon (20,116) (92,116) (87,138) (25,138); foot rect x22 y134 w68 h10 r5 | `#2B7350`, foot `#1F5A40` |
| Oil gauge | window rect x31 y121 w50 h9 r4.5; oil rect x33 y123 h5 r2.5, width = 46 x max(0.15, 1 − elapsedHours / 96) | window `#173F2E`, oil `#F5B342` |

3. THE Oil_Gauge is the dengue-vigil R14.3 elapsed-time motif. It SHALL drain linearly and never change color. Examples: 0 h gives 46; 31.2 h gives 31.1; 48 h gives 23; 82 h or more gives 6.9 (the floor, so the lantern never looks empty or finished). Before the watch opens it is full (46).
4. States:
   - Lit (watch open): flame plus face as above.
   - Dozing (DV-S3, before the watch): no flame; a 6 px vertical wick stroke `#B5AE97` at (56,70)-(56,76); closed eyes as two arcs (40,94)-(49,94) and (63,94)-(72,94) dipping 2; a flat mouth (52,103)-(60,103); "z" marks at (76,40) 16 px and (86,28) 12 px in `#8F8872`.
   - Holding the clinic card (DV-S5 due state, DV-S7 peek, DV-S7c): add a clipboard rotated 12 degrees at (70,86): card 34 x 44 r5 `#FFFDF6` with a 2 px `#B5AE97` border, clip 12 x 8 `#2B7350` at the top, three dashed lines `#2B7350`.
5. Bati SHALL be decorative (`aria-hidden`); the number and text carry the meaning.

### Requirement U2-R21: DV stitched timeline

**Priority:** P0 · DESIGN-SPEC 5.4 · `dv-today.png`, `dv-today-night.png`, `dv-today-bn.png`

**User Story:** As a caregiver, I want to see where the typical 24 h and 48 h marks fall, without the line ever looking done.

#### Acceptance Criteria

1. Height 44. A dashed track (2.5 px, `stitch`) at y7 across the width.
2. THE Timeline SHALL span **S = max(60, elapsedHours + 12)** hours; every x position is `hours / S` of the width.
3. Fill: `thread`, 7 px tall, radius 4, from 0 to Elapsed.
4. Markers at 24 h and 48 h: a cross-stitch "✕" glyph (Baloo 2 15/800, `text`), centered on the track, with labels "24 h", "48 h" (bn "২৪ ঘণ্টা", "৪৮ ঘণ্টা"), 12/600 `muted`. Left label "Fever came down" ("জ্বর কমেছে").
5. Now dot: 16 px circle, `surface` fill, 3.5 px `thread` ring, at the Elapsed position.
6. Under it, the label required by dengue-vigil R3.4 (Q-001): "24 h and 48 h: typical window (CDC), not a safe-after time." (bn draft: "২৪ ও ৪৮ ঘণ্টা: সাধারণ সময়সীমা (CDC), এর পরেও ঝুঁকি থাকতে পারে।"). The source name SHALL come from the registry entry for Q-001 (S-003, CDC).
7. Examples: Elapsed 31.2 h gives S = 60; 24 h at 40%, 48 h at 80%, now at 52%. Elapsed 52.3 h gives S = 64.3; 24 h at 37.3%, 48 h at 74.6%, now at 81.3%. The line never fills completely, so it never reads as "done".
8. WHERE Q-001 is not verified at build time, THE Timeline SHALL hide both markers, their labels and the label line, and show Q-004 instead (dengue-vigil R3.8).

### Requirement U2-R22: WH ghost

**Priority:** P0 (drawn on WH-S1) · WH-REVISION section 4 · `wh-tonight.png`, `wh-landing.png`, `wh-feeding.png`

**User Story:** As a parent, I want a friendly ghost, with a candle glow that grows as time since the last feed grows, while the time is always shown as text.

#### Acceptance Criteria

1. THE ghost SHALL be `assets/wh/ghost.svg` (viewBox 150 x 180), drawn as it is: solid cream `#F1E3D0` body at full strength in both themes, black eyes with white highlight dots, pink cheeks, a smile, one arm out to the left and the candle held low on the right. It is 40% of the dial size.
2. THE ghost SHALL float 4 px over 6 s and the flame SHALL flicker over 2.6 s. Both are off under Reduced_Motion.
3. Presence (witching-hour R2.2, same formula): `presence = 0.15 + 0.85 x smooth(min(elapsed / 6 h, 1))` with `smooth(x) = x²(3 − 2x)`. Examples: 0 min gives 0.15; 2 h 10 m gives 0.40; 3 h gives 0.575; 6 h or more gives 1.00. A running feed sets presence to its 0.15 floor.
4. Presence SHALL drive only the amber glow behind the ghost and the candle halo. THE glow is a circle centred at (160, 166) in the 320 x 320 dial box with radius `70 + 60 x presence` and opacity `(0.18 + 0.62 x presence) x glowA` (glowA 0.75 by day, 1 at night), filled with a radial gradient of `#F2A33A` at opacity 0.55, 0.14 at 55% and 0 at the edge. The candle halo opacity is `0.08 + 0.22 x presence`. The ghost body, eyes, cheeks and smile never change.
5. THE glow SHALL ease to a new value over 600 ms and SHALL still update under Reduced_Motion, without the easing. Presence is continuous and non-decreasing while time passes, and the time is always shown as text.
### Requirement U2-R23: WH night dial

**Priority:** P0 for the drawing on WH-S1 (sample events) and for tonight's live events on Tonight · WH-REVISION sections 5 and 6 · `wh-tonight.png`, `wh-tonight-s.png`, `wh-landing.png`, `wh-feeding.png`

**User Story:** As a parent, I want tonight's feeds, diapers and sleep on one clock face.

#### Acceptance Criteria

1. THE dial box SHALL be a 320 x 320 viewBox, drawn 296 px at 390 x 844 and 166 px at 360 x 640, with ring radius R = 122.
2. Time mapping: 8 pm at 9 o'clock, clockwise, 22.5 degrees per hour, to 8 am at 6 o'clock. Angle from 12 o'clock: `(270 + 22.5 x minutesSince8pm / 60) mod 360`. Examples: 8 pm gives 270; midnight gives 0; 2:31 am gives 56.6; 8 am gives 180.
3. Track: 14 px `track`, round ends, from 8 pm to 8 am. The 8 am to 8 pm quarter is a dotted line: 2 px `ink3`, dash 1 gap 8, round caps.
4. Marks, each with a 2 px `edge` stroke: feeds are 8 px-radius dots in `feed`; diapers are diamonds 19 px across in `diaper`; sleep is a 14 px band in `sleep` at 90% (a running sleep grows live).
5. Running feed: a full-strength `feed` band from its start to now; the other marks dim to 55%.
6. Now hand: amber (`candle`), a 3 px line from R − 30 to R and a 6 px-radius dot on the ring with a 2 px `edge`. It moves once a minute.
7. Labels 8p, 12a, 4a and 8a at R + 24, Figtree 12/600 `ink2`. A new mark pops onto the dial over 420 ms (off under Reduced_Motion).
8. THE hanging mobile (WH-REVISION section 6): three strings from the hero card's top edge in its corners (left x 22, a 30 px star on a 40 px string; left x 68, a 24 px crescent on an 18 px string; right 24 from the edge, a 26 px star on a 46 px string; 80% size at 360). Shapes are `mob`, strings 1.2 px `ink3`. Each sways ±3 degrees over 8 s, ease-in-out, alternate, delays 0, 1.3 and 2.6 s, off under Reduced_Motion.
9. Legend under the number: feeds dot, diapers diamond, sleep band, 12.5 `ink2`. It is required, because color is not the only cue.
### Requirement U2-R24: DV-S1 Home page (mobile)

**Priority:** P0 · DESIGN-SPEC 6 DV-S1 · `dv-landing.png`, `film-T7.png`

**User Story:** As a judge or a new family, I want to understand the app in one screen and reach the watch in one tap.

#### Acceptance Criteria

1. Hero scene, 390 x 540 at top 0: a large version of 5.1 (window x40 y70 w310 h300, curtains to the full height, sill y368) with lit Bati 120 x 160 at left 135, top 228. The glow is centered on Bati. The Oil_Gauge shows full.
2. Floating Top_Bar: wordmark, language switch.
3. Hero text at top 420, sides 20, gap 10: "Keep watch at home, day and night." (38/800); the Bangla line Baloo Da 2 21/700 `accent-text` "বাড়িতে ডেঙ্গু রোগীর পাশে, দিনে ও রাতে।" (draft); the lead 16/500 "A record of what you see and do, with cited public-health guidance. Works offline. No account."
4. Primary "Open the watch" (60 tall, 17/700) → `/watch/`. Secondary "Try the demo: Day 4, the fever breaks" → `/demo/`.
5. Eyebrow "What it does", then three category tiles (radius 22, padding 14 x 16) with icon, title and one line:
   - butter: "Counts the hours after the fever comes down" / "The time when warning signs usually appear, with the CDC and WHO words beside it."
   - sky: "Asks the warning-sign questions" / "Any Yes or Not sure sends you to Go to hospital now."
   - mint: "Makes a clinic card" / "Every fact with its time, in English and Bangla, to show at the hospital."
6. Eyebrow "What it does not do", then `app.doesNot`.
7. "If in doubt, go to hospital now." with the small red hospital icon.
8. Chips: Works offline · Install (only after `beforeinstallprompt`; iOS shows "Share, then Add to Home Screen") · Sources → `/sources/`.
9. Footer: "Not medical advice and not a medical device. Kiroween 2026, built with Kiro." Links: Sources, About, GitHub, Witching Hour.
10. Sticky bar: the Dock geometry with the pill replaced by "Open the watch" (16/800, `text` on `dock`), plus the Urgent_Pill.
11. THE Home_Page SHALL show the dengue-vigil R15.1 framing (what it does, what it does not do, "If in doubt, go to hospital now").

### Requirement U2-R25: DV-S2 Home page desktop

**Priority:** P1 · DESIGN-SPEC 6 DV-S2 · `dv-landing-desk.png`

#### Acceptance Criteria

1. AT widths of 1024 px or more: full-bleed wall gradient; the window (x660 y110 w520 h460) with curtains on the right half; Bati 176 x 236 at (832,340); the glow behind it.
2. Left column at x72, width 500: wordmark row at y40; H1 64/800 at y170; Bangla line 28/700; lead 19; buttons Open the watch (primary), Try the demo (secondary on `surface`), Go to hospital now (filled urgent, 60 tall); the does-not line in small.
3. From 600 to 1023 px: the mobile page centered at max width 560.

### Requirement U2-R26: DV-S3 Today, before the fever comes down

**Priority:** P0 · DESIGN-SPEC 6 DV-S3 · `dv-today-before.png`

**User Story:** As a caregiver on day 2 of the fever, I want to see which day it is and the one button that starts the watch.

#### Acceptance Criteria

1. Scene (5.1, day or night), the Ring track only, Bati dozing with a full gauge.
2. Floating Top_Bar and patient chip "{name} · Illness day {n}" with a chevron (opens the patient picker).
3. Scene sheet at top 352, radius 30, padding 22 16, gap 12, with the gold stitch line on its top edge, containing:
   - Eyebrow "Days of illness" (`dv.home.timeline`).
   - Day strip (dengue-vigil R2, M17): 6 dots of 36 px, evenly spaced, number Baloo 2 15/800 and a word under it 12/700 `muted`. Past days: `accent-tint` fill, `accent-text` number, "done". Today: `surface` fill, 2.5 px dashed `thread` ring, "today". Later days: transparent with a 2 px `line` ring, "next".
   - `dv.watch.notStarted` 15.5/600.
   - Primary "The fever has come down" (`dv.break.manual`), thermometer icon → DV-S3b (until DV-S3b lands, the existing confirm flow).
   - Two tiles: Temperature (value, then time on its own line) and "Since last urine".
   - "If in doubt, go to hospital now." line.
4. Dock (Today active), Urgent_Pill.
5. THE dengue-vigil R2.3 heightened-watch banner, when in its window, SHALL stay shown (it is an information banner, SK-7 note).

### Requirement U2-R27: DV-S3b Start the watch

**Priority:** P1 · DESIGN-SPEC 6 DV-S3b · `dv-watch-open.png` · dengue-vigil R3.2, R3.3, R3.4

#### Acceptance Criteria

1. A Sheet over the Scene (top 96), with Bati lit behind the scrim.
2. Header: butter icon tile with thermometer; H2 `dv.break.confirm` "Start the 48-hour watch?"; small "The fever has come down · now, {time}".
3. Q-005 verbatim in a quote block (3 px gold dashed left rule, 15/600), then the source link "WHO: Dengue and severe dengue, Q&A". Q-002 verbatim in a quote block, then the source link "CDC: Clinical signs and symptoms". Link titles come from the registry.
4. Eyebrow "Check every · your choice" (`dv.check.interval`, `dv.check.fromLabel`), then the interval chips (SK-6), none selected.
5. Primary "Start the watch" SHALL be always enabled: logging the Fever_Break is never blocked (dengue-vigil R3.2). IF no chip was chosen, THEN the watch opens in the no-interval state (U2-R19.9).
6. WHEN confirmed, THE DV SHALL log the Fever_Break and the Interval, close the Sheet (reverse T5), grow the Ring Arc from 0 over 600 ms (from T7), and show "Do the first warning-sign check now." (`dv.watch.firstCheck`) in the next-check card.

### Requirement U2-R28: DV-S4 Today, watch open (signature)

**Priority:** P0 · DESIGN-SPEC 6 DV-S4 · `dv-today.png`

**User Story:** As a caregiver in the critical watch, I want the hours since the fever came down, when the next check is due, and the check button, all on one screen.

#### Acceptance Criteria

1. Scene, Ring with Arc, lit Bati with the Oil_Gauge, Spark at the Arc tip.
2. Floating Top_Bar and patient chip "{name} · Illness day {n}".
3. Urgent and due alerts (SK-7) at the top of the scene sheet, if any.
4. Scene sheet (top 352):
   - Elapsed row: "31h 12m" (number 50/800, units 24) on the left; on the right "since the fever came / down, {weekday} {time}" (13.5 `muted`, right-aligned). THE number SHALL count past 48 h and never reset, except when the Fever_Break is voided (dengue-vigil R3.7).
   - Timeline (5.4) with the required label.
   - "If in doubt, go to hospital now." 13.5/700 with the 16 px red hospital icon (dengue-vigil R3.4).
   - Next-check card: `c-check-bg`, radius 22, an inner dashed border, a 34 x 46 Bati, then "Next warning-sign check in {n} min" 15/700 and "Last check {time} · every {interval} min, your choice" 12.5 `muted`. The last-check time meets dengue-vigil R4.3.
   - Primary "Check warning signs now" (shield icon) → DV-S7 with T1 (until DV-S7 lands, the existing check screen).
   - Two tiles: "Since last urine" (sky) and "Next dose allowed" (mint; hidden when there is no medicine plan).
5. Dock (Today active), Urgent_Pill.
6. THE screen SHALL have a visually hidden summary before the Scene: "{h} hours {m} minutes since the fever came down. Next warning-sign check in {n} minutes."

### Requirement U2-R29: DV-S4s Today at 360 x 640

**Priority:** P0 · DESIGN-SPEC 6 DV-S4s · `dv-today-s.png`, `dv-today-s-guide.png`

#### Acceptance Criteria

1. Scene 270 tall; Ring 190 at (85,76); Bati 72 x 96 at (144,116); sheet at top 246, padding 20 14, gap 9; number 40, units 20; the next-check card shortened to "Next check in {n} min" and "Last check {time} · every {n} min"; the Bati in the card 26 x 36.
2. The tiles move below the fold. The "If in doubt" line moves under the primary button.
3. THE primary button's top edge SHALL be at y ≥ 384 and fully visible above the Dock without scrolling (in the PNG it sits at about y 474 to 530).

### Requirement U2-R30: DV-S5 Bangla, check due, and DV-S6 night past 48 hours

**Priority:** P0 · DESIGN-SPEC 6 DV-S5, DV-S6 · `dv-today-bn.png`, `dv-today-night.png`

#### Acceptance Criteria

1. DV-S5 is DV-S4 with `lang="bn"` and Bangla digits, plus the existing draft mark "বাংলা খসড়া, পর্যালোচনা চলছে" as a chip beside the patient chip (Noto 11/700, `due-text` on `due-tint`, 1 px dashed `due` border, radius 999).
2. Due state: the Arc is full; Bati holds the clinic card; the next-check card reads `dv.check.prompt` "বিপদ-লক্ষণ দেখার সময় হয়েছে।" with "শেষ দেখা {time} · আপনার ঠিক করা প্রতি {n} মিনিটে"; the button reads "এখন বিপদ-লক্ষণ দেখুন". In English the due text is `dv.check.prompt` "Time to check for warning signs." with the due triangle before it.
3. Bangla strings from `bn.ts` SHALL be used verbatim. New Bangla is draft (U2-R59).
4. DV-S6: night tokens and the night Scene (moon, stars, dim curtains), the night Arc gradient, no Spark, no shadows.
5. At 52h 20m the Timeline uses S = 64.3: the 48 h marker sits at 74.6%, just left of the now dot at 81.3%. The "If in doubt" line is replaced by `dv.watch.keep` "Keep watching until a clinician confirms recovery." 13.5/600 (dengue-vigil R3.5).
6. Nothing SHALL change color at 24 h or 48 h.

### Requirement U2-R31: DV-S7 Check for warning signs

**Priority:** P1 (the data fields in criterion 6 are P0, because the P0 Ring needs Complete_Check) · DESIGN-SPEC 6 DV-S7 · `dv-check.png`, `film-T1.png`, `film-T2.png` · dengue-vigil R4

#### Acceptance Criteria

1. Top_Bar: Back chip "Today"; language switch.
2. H1 `sign.checkTitle` 30/800 (right padding 92 for Bati); small "Answer what you see now · {name} · {answered} of {total}".
3. Stitch progress: one 6 px segment per item, gap 5, radius 3. Answered: `thread`. Unanswered: `line`.
4. Quote block with Q-004 (`sign.watch`) verbatim, 14/600, and the source link.
5. One card per item, in the order and text of the registry (`warning-signs.json`), including lower-case first letters. Card: `surface`, radius 22, padding 12, 1 px `line`, `shadow`.
   - Head row: a 30 px number circle (2 px dashed `line-strong`, number 13/800 `muted`), then the item text 17.5/700, and under it the Bangla text (Noto 14/600 `muted`) from `bn.ts` (dengue-vigil R4.6, R13).
   - Answer row: three equal buttons "Yes", "No", "Not sure", 56 tall, radius 18, gap 6, 1.5 px `line` border on `bg`, 16/700.
   - No: fills `text` with `bg` text and a tick icon; the number circle turns solid `thread` with a tick.
   - WHEN Yes or Not sure is tapped, THE DV SHALL record the answer and open DV-S9 at once (dengue-vigil R4.2) with T4. No Breather.
   - WHEN a chosen answer is tapped again, it SHALL be cleared.
6. Data (P0): keep the existing `sign_check` fields `answers` and `unsure` with their current meaning, and add `no` (ids answered No) and `complete` (true only when every item has an answer). A Yes or Not sure SHALL save the check at once with `complete: false` and whatever was answered so far, then open DV-S9. Only a Complete_Check resets the Ring Arc and updates "Last check" on Today (dengue-vigil R4.3). Interrupted checks still appear in the Log and on the clinic card with their answers and times.
7. Bati peeks at the top right (84 x 112 at right 12, top 62) holding the clinic card.
8. Dock (Check active).

### Requirement U2-R32: DV-S7b Check, end of the list

**Priority:** P1 · DESIGN-SPEC 6 DV-S7b · `dv-check-end.png` · dengue-vigil R4.3, R4.4

#### Acceptance Criteria

1. After the last item ("Something else worries me", `sign.other`): the R4.4 closing prompt in a `c-check-bg` alert, "If any warning sign appears, seek care now." 15/600; then, small, Q-003 verbatim with a WHO link and Q-008 verbatim with a CDC link.
2. Primary "Save check" (`dv.sign.save`), enabled only when every item has an answer. WHEN Save is tapped with unanswered items, THE unanswered items SHALL get a 2 px `due` ring and the Toast "Answer every item first" (new copy).
3. WHEN saved, THE DV SHALL record the check with time, answers and caregiver (R4.3) and play T3 into DV-S7c.

### Requirement U2-R33: DV-S7c Check saved (breather)

**Priority:** P1 · DESIGN-SPEC 6 DV-S7c · `dv-check-saved.png`, `film-T3.png`

#### Acceptance Criteria

1. Background: vertical gradient from `#F6E6CF` to `bg` at 60% (night: `#1B1A16` to `bg`).
2. A 200 px glow circle with a dashed stitch ring r82 at (95,120), size 200. Bati holding the card, 108 x 145, at (141,144).
3. Three 52 px badges (`surface`, a soft shadow) with 24 px icons: tick in `c-check` at (62,150); card in `c-urine` at (276,136); clock in `accent` at (290,250).
4. At top 340, centered, gap 14: H1 "Check saved, {time}" 30/800; "Added to the clinic card. Next check at {time}." 16; a card with the gold stitch border: "If any warning sign appears, seek care now." 17/800, then "WHO and CDC" links (R4.4 again, so the closing prompt is the last thing seen).
5. Primary "Back to Today" at bottom 100 → DV-S4 (reverse T1). Dock (Check active).
6. THE words well, fine, safe, normal and all clear SHALL never be used here.

### Requirement U2-R34: DV-S8 Log

**Priority:** P0 (DESIGN-SPEC section 1; section 6 says P1, section 1 wins, logged) · DESIGN-SPEC 6 DV-S8 · `dv-log.png`, `film-T5.png`, `film-T6.png`

**User Story:** As a caregiver, I want every record type in one grid, each one tap away, with today's list under it.

#### Acceptance Criteria

1. Top_Bar: "Log" (Baloo 2 26/800) and a patient chip.
2. A 2 x 2 grid of category tiles, min height 92: Temperature (last value and time), Passed urine (`dv.log.urine`), Vomited (`dv.log.vomit`; "6 h: {n}" and "1 h: {n}", plus a 34 tall "With blood" chip at the tile's bottom right that logs the vomit with the blood flag, `dv.vomit.withBlood`, and raises the existing urgent alert), Medicine (next allowed time).
   - Temperature opens DV-S8b with T5 (until DV-S8b lands, the existing temperature entry).
   - Urine and vomit log in one tap and play T6 (when T6 lands; the Toast in any case).
   - Medicine opens DV-S11 (until DV-S11 lands, the existing medicines screen).
   - Drinks (dengue-vigil R8) are not built today; UI v2 does not add them. When they exist, they are a fifth full-width tile under the grid (count in the last 24 h, "caregiver tally").
3. Eyebrow "Today", then a stitched vertical list (M18): a 2.5 px dashed `stitch` rail at x11 inside a 30 px left padding; rows 58 tall, each with an 18 px dot in its category color (4 px `bg` halo), title 16/700, subtitle "by {who}" 13 `muted`, and the time 14/700 `muted` on the right.
4. Undo Toast (SK-5) after each log.
5. Dock (Log active).
6. Before the watch starts, a secondary "The fever has come down" SHALL sit under the grid.

### Requirement U2-R35: DV-S8b Temperature sheet

**Priority:** P2 · DESIGN-SPEC 6 DV-S8b · `dv-temp.png`, `film-T5.png` · dengue-vigil R3.1

#### Acceptance Criteria

1. Sheet header: apricot icon tile, "Temperature", "One tap per digit group", and the °C / °F switch.
2. Wheel: 168 tall, radius 22, `bg`, with a 54 tall `s2` selection band; whole-degree column (36 to 42 °C, or 96 to 108 °F), a ".", a tenths column (0 to 9), then the unit. The selected value is 44/800; the rows above and below are 22/700 `muted` at 55%.
3. "When" row (SK-6).
4. Primary "Save {value}". One tap per digit group, no free text. THE temperature screen SHALL never say the fever has broken (dengue-vigil R3.2).
5. THE wheel ranges SHALL stay inside the existing event field range (`value` 300 to 1130 tenths); the wheel adds no clinical threshold.

### Requirement U2-R36: DV-S9 Go to hospital now

**Priority:** P1 · DESIGN-SPEC 6 DV-S9 · `dv-go.png`, `film-T4.png` · dengue-vigil R9

#### Acceptance Criteria

1. A full-screen layer over the tool, and the page `/hospital/` (P1).
2. Red header: `urgent`, 250 tall, bottom radius 34, containing the Top_Bar (Back chip in outline, language switch), a 56 hospital icon, H1 "Go to hospital now" 34/800 with "এখনই হাসপাতালে যান" Baloo Da 2 19/700 under it (R9.6), and `dv.go.bring` 16/700.
3. Reasons card overlapping the header: `surface`, 2 px `urgent` border, radius 20, the urgent mark and "Reasons recorded" (`dv.go.reasons`). One line per open alert and per Yes or Not sure in the latest check, with its time. Then the matching quote, for example Q-003, with its source. WITH no reasons (R9.4): "Go to hospital now if you are worried" with Q-003 and Q-008.
4. Call rows (64 tall, radius 22, `surface`) SHALL show only numbers verified on an official source (R9.2): "Call 999" / "Emergency (999)"; "Call 16263" / "Health helpline (DGHS), advice only". Otherwise only `help.fallback` "Call your local emergency number" (R9.3).
5. Row "Open clinic card" (butter tile) / "As of {time} · English and Bangla" → DV-S10.
6. No hospital names, distances or travel times (R9.5). Opens within 1 second offline (R9.4).
7. Night theme: the header is `urgent-tint` (`#3A1A16`) instead of a bright red block (R14.2), with the title, icon and Back chip in `urgent-text`; the reasons card keeps its 2 px `urgent` border.
8. The Dock stays; the Urgent_Pill gets an extra ring (3 px `bg` gap, then a 2 px `urgent` ring) to show it is the current place.

### Requirement U2-R37: DV-S10 Clinic card

**Priority:** P1 · DESIGN-SPEC 6 DV-S10 · `dv-card.png` · dengue-vigil R10

#### Acceptance Criteria

1. Top_Bar: Back chip; a share icon button (48, `surface`, bordered).
2. Title row: H1 "Clinic card" with "ক্লিনিক কার্ড" (Baloo Da 2 `muted`) under it; on the right, small "As of" and the time 15/700.
3. Card: `surface`, radius 24, gold stitch inner border. Rows separated by a 1 px dashed `line`. Each row: the key 13.5/600 `muted` with its Bangla label under it (Noto 12.5); the value 15/700, right-aligned.
4. Rows in this order (R10.1): Patient · Fever started and Illness day · Fever came down · Temperatures (each value with its time) · Last urine and longest gap in 24 h · Vomits 24 h, 6 h and blood · Warning signs reported with times · Medicines with times and any overrides, then plan as entered · Drinks (P1) and Lab results (P2) if any · Alerts with quote and source (R10.5).
5. "Bangla: translation pending review" chip while any Bangla label is draft (R10.4).
6. Bottom buttons, side by side above the Dock: "Copy text" (secondary, card icon) and "Print".
7. No interpretation, diagnosis or risk words (R10.3).

### Requirement U2-R38: DV-S11 Medicines

**Priority:** P2 · DESIGN-SPEC 6 DV-S11 · `dv-meds.png` · dengue-vigil R7

#### Acceptance Criteria

1. Back chip "More"; patient chip. H1 "Medicines"; a small Bati 52 x 70 at the top right.
2. Plan tile (mint): "From your prescription or label", the name 24/800, then "{gap} minutes between doses · most in 24 hours: {max}".
3. WHEN blocked: a due alert "Too soon" with `dv.med.blocked`, then two small cards: "Next allowed time" (24/800) and "Last dose logged by" (`dv.med.lastBy`; "{who}, {time}" 20/800). Secondary "Log it anyway" (`dv.med.override`) asks `dv.med.reason` in a Sheet; the override shows on the clinic card. Note line "Logging anyway asks why, and the clinic card shows it."
4. WHEN not blocked: primary `dv.med.log` "Log a dose now".
5. No dose amount, unit or preset SHALL appear (clinical-safety; dengue-vigil R7.3).

### Requirement U2-R39: DV-S12 More sheet

**Priority:** P0 (DESIGN-SPEC section 1; section 6 says P1, section 1 wins, logged) · DESIGN-SPEC 6 DV-S12 · `dv-more.png`

#### Acceptance Criteria

1. Rows (SK-6): Medicines (mint) · Clinic card (butter) · Patients and family (sky) · Handoff summary · Move to another phone (Transfer) · Settings (language, Day / Night / Auto, digits, check interval) · About and sources.
2. The demo is on the Home_Page, not here.
3. Dock: More active.

### Requirement U2-R40: WH-S1 Home page (mobile)

**Priority:** P0 · DESIGN-SPEC 6 WH-S1 · `wh-landing.png`

#### Acceptance Criteria

1. The Dial (5.6) at 390 x 560 with sample events, and the Ghost at Presence 0.85.
2. Floating wordmark.
3. Text at top 480, sides 20: H1 `app.tagline` "A quiet night log for new parents." 40/600; lead 17 `muted` "Log a feed, diaper or sleep in one or two taps. Your log stays on this phone."; primary "Open tonight" → `/tonight/`; outlined "Demo night for judges" (`wh.demo.link`) → `/demo/`.
4. Eyebrow "What it does": three category tiles with `firstrun.does.2`, `.3` and `.4`.
5. Eyebrow "What it does not do": `app.doesNot`.
6. Sticky bar: an "Open tonight" pill plus the Get help pill.
7. THE sample events SHALL be labeled as sample data and SHALL NOT be read from or written to the user's log.

### Requirement U2-R41: WH-S2 Home page desktop

**Priority:** P1 · DESIGN-SPEC 6 WH-S2 · `wh-landing-desk.png`

#### Acceptance Criteria

1. Background: a radial glow at 72% 50%.
2. The Dial at 540 x 720 on the right (x700, y40), with the Ghost 204 x 245 at (868,290).
3. Left column at x72, width 540: H1 64/600; lead 19 `muted`; buttons Open tonight, Demo night, and Get help now (outlined urgent); small does-not line.

### Requirement U2-R42: WH-S3 Tonight (signature) and the 360 x 640 layout

**Priority:** P0 · WH-REVISION section 7 · `wh-tonight.png`, `wh-tonight-s.png`, `wh-tonight-s-guide.png`

#### Acceptance Criteria

1. Tonight SHALL be a no-scroll flex column: a 44 tall top row (a "Hand over" pill, "Baby" with the age, a 44 px person circle to Settings); a hero card taking the remaining space (radius 32; night uses the `hero` gradient, day a white card with a shadow) holding the mobile, the dial with the ghost, the caps label, the big number, `wh.night.at` and the legend; then a one-tap grid.
2. THE grid SHALL be 3 x 2 with gap 8: Feed left, Feed right and Bottle (feed); Wet diaper and Dirty diaper (diaper); Sleep starts (sleep, reading "Woke" while a sleep runs, with a 2 px inset `sleep` ring). Tiles are 74 tall with radius 22 at 390, each with a 30 px category circle holding an ink icon. At 360 they are 52 tall with radius 18 and a 24 px circle.
3. At 360 x 640, in every state, the top tile row SHALL start at y ≥ 384 and the last row SHALL end at least 8 px above Get help now (pill 56 tall, 6 above the 60 px dock). Get help now stays 56 tall (R16.6).
4. WHILE a sleep is running, the "Sleep starts" tile SHALL read "Woke" (`wh.type.sleep_end`) and end it.
5. The toast SHALL drop in at the top (top 62, 58 at 360) over 220 ms with Undo, and SHALL never cover the tiles. The undo window is the core window, unchanged.

### Requirement U2-R43: WH-S4 While a feed runs

**Priority:** P0 · WH-REVISION sections 4, 5 and 7 · `wh-feeding.png`

#### Acceptance Criteria

1. The dial SHALL dim past marks to 55% and draw the running feed band. The glow SHALL drop to presence 0.15.
2. The hero SHALL show "FEEDING NOW · LEFT" in the feed color (`feedText` by day), the running time "12m 40s" in Fredoka and "Started {time}".
3. The grid SHALL be replaced by a 2 : 1 row, 64 tall (56 at 360): "Feed done" (a `btn` pill with a tick) and "Switch" (a card pill in the feed color; `ink` by day).
4. The toast "Feed left started, 2:31 am" with Undo.
### Requirement U2-R44: WH-S5 Night log

**Priority:** P2 · DESIGN-SPEC 6 WH-S5 · `wh-night.png`

#### Acceptance Criteria

1. Header: "Tonight" (26/600) and a "Hand over" chip (→ handoff).
2. Three summary tiles (78 tall): feeds count, diapers count, time asleep (24/600 numbers).
3. A stitched vertical list like DV-S8. Rows: title 16/700, subtitle with the amount and "by {who}" 13 `muted`, time 14/700. Dot colors by category.
4. "From your own log" counts only; no targets or norms (`wh.week.note`).

### Requirement U2-R45: WH-S6 Medicine, too soon

**Priority:** P2 · DESIGN-SPEC 6 WH-S6 · `wh-medicine.png` · witching-hour R3

#### Acceptance Criteria

1. Header "Medicine", a "Plan" chip, and a small Ghost (44 x 54) beside it.
2. Plan card: eyebrow `wh.plan.fromLabel` in medicine color; name 24/600; "Shortest gap {n} min · most doses in 24 hours: {n}"; `wh.plan.check`.
3. Due alert, dashed border: "Too soon" and `wh.dose.blocked` filled in.
4. Outlined "Do not log it" (`wh.dose.cancel`) first; a text button "Log it anyway" (`wh.dose.override`) in `due-text` second. It asks `wh.dose.reason`.

### Requirement U2-R46: WH-S7 Get help now

**Priority:** P2 · DESIGN-SPEC 6 WH-S7 · `wh-help.png` · witching-hour R5

#### Acceptance Criteria

1. Back chip. A 56 circle with a 2.5 px urgent ring and the help icon; H1 `help.title` "Get help now if your baby:" 30/600.
2. `wh.lead.nhs` "A health service (NHS) says:" small, then one block per verified quote, verbatim (currently Q-011 and Q-012). Each block: `surface`, radius 22, 3 px `urgent` left border, the quote 16/1.4, and the source link.
3. `help.notfull` 600 weight.
4. Outlined button "Call your local emergency number" (`help.fallback`, short form; no digits, R5.4; no UK-only numbers, R5.3).
5. The Get help pill is in its current-place state (`urgent-tint` fill).

### Requirement U2-R47: WH-S8 More sheet

**Priority:** P0 (DESIGN-SPEC section 1; section 6 says P1, section 1 wins, logged) · DESIGN-SPEC 6 WH-S8 · `wh-more.png`

#### Acceptance Criteria

1. Rows (SK-6): Changing of the guard (feed colors) · Crying (sleep colors): a Sheet with one-tap "Crying" and "Calm again", the 7 days and the coping card · Temperature (temperature colors) · Send to the other phone (Transfer) · Settings (birth date, language) · About · Demo night for judges.
2. Note and any other existing log types stay where they are today.

### Requirement U2-R48: WH-S9 Bottle sheet

**Priority:** P2 · DESIGN-SPEC 6 WH-S9 · `wh-bottle.png` · witching-hour R1.3

#### Acceptance Criteria

1. Header: feed icon tile, "Bottle", "Amount is optional", ml / oz switch.
2. Stepper: "−" and "+" buttons, 64 x 64, `s2`, 28 px glyphs, with the amount between them (46/600, unit 22) and "Amount you measured" under it.
3. `wh.when.label` and the "When" row.
4. Primary "Log bottle, {amount}" (or "Log bottle" with no amount).
5. THE amount SHALL stay a record with no comparison or target (witching-hour R1.3, P-WH-13). IF the existing bottle event has no unit field for oz, THEN the ml / oz switch SHALL be omitted rather than adding a conversion rule (witching-hour design 12: conversion needs a rounding rule).

### Requirement U2-R49: Motion engine and rules

**Priority:** P1 (criterion 3 applies to every motion that ships, at any priority) · DESIGN-SPEC 7.1 · `film-T1.png` to `film-T8.png`

#### Acceptance Criteria

1. Screen-to-screen changes in the same document SHALL use the View Transitions API (`document.startViewTransition`) with named elements (`view-transition-name`) for the shared pieces. WHERE it is unsupported, the same keyframes SHALL run with the Web Animations API. WHERE neither is available, the swap SHALL be instant.
2. Easing tokens: `ease-push` = `cubic-bezier(0.2, 0.8, 0.2, 1)` (screen pushes, sheet rise, growing shapes); `ease-pop` = `cubic-bezier(0.34, 1.56, 0.64, 1)` (character arrival, badges); `ease-fade` = `cubic-bezier(0.4, 0, 0.2, 1)` (opacity); `linear` (countdown ring only).
3. Under Reduced_Motion every transition SHALL be an instant swap and every ambient loop SHALL stop. The Ghost's Presence and the Oil_Gauge still update, because they carry information.
4. The Dock and Urgent_Pill SHALL never move during a transition. Only the active item's highlight changes.
5. Input stays live: a tap during a transition SHALL finish it at once and handle the tap.
6. Each transition SHALL match the frames of its filmstrip `motion/film-T{n}.png` at the times in its row.

### Requirement U2-R50: Transitions T1 to T5

**Priority:** P1 · DESIGN-SPEC 7.2 · `film-T1.png` to `film-T5.png`

Times are ms from the tap. "A" is the screen being left, "B" the screen arriving.

#### Acceptance Criteria

1. **T1 · Today to Check: horizontal push (M1)** · 320 ms · frames 0, 60, 120, 180, 240, 320.
   - B (everything except the Dock) slides in from translateX 390 to 0 over 0 to 320, `ease-push`.
   - A slides from 0 to −117 (30% parallax) and dims to brightness 0.92 over the same time.
   - The Dock's active highlight fades in on "Check" from 120 to 320.
   - Reverse (Back, or Back to Today): B leaves to +390, A returns from −117.
   - Also used for every Dock destination change (DV and WH) and every Back chip.
2. **T2 · Answering "No" (M4, M14)** · 750 ms · frames 0, 75, 150, 250, 400, 550, 750.
   - 0 to 150: the No button fills from `bg` to `text`, its text from `text` to `bg`, the border to `text` (`ease-fade`).
   - 150 to 350: the number circle fills with `thread`, and the dashed ring becomes solid.
   - 150 to 400: the next stitch segment fills left to right (scaleX 0 to 1, origin left).
   - 150 to 650: Bati's peek rotates 0 to −8 to 0 degrees (a nod, `ease-fade`).
   - 450 to 750: the list scrolls up by one card height (152) so the next unanswered item sits where this one was (`ease-push`). Skip the scroll on the last item.
3. **T3 · Save check to breather (M2, M3)** · 2400 ms · frames 0, 150, 300, 600, 900, 1200, 1500, 1800, 2400.
   - 0 to 200: A fades out and lifts 20 px. 100 to 300: B's background fades in. 150 to 450: the glow and stitch ring grow from scale 0.6 to 1 and fade in. 200 to 560: Bati drops in from +24 px and fades in (`ease-pop`).
   - From 600: the title words fade in and rise 6 px, one word every 120 ms, each over 200 ms. Title end + 100: the next-check line fades in over 250. Title end + 300: the closing-prompt card rises 10 px and fades in over 300.
   - 900, 1500, 2100: the three badges pop from scale 0 to 1 over 300 (`ease-pop`), in the order tick, card, clock.
   - 1700 to 1950: the "Back to Today" button fades in.
   - The Dock stays put throughout.
4. **T4 · Urgent pill grows into Go to hospital now** · 400 ms · frames 0, 60, 120, 180, 240, 300, 400.
   - 0 to 300: a red shape (`urgent`) grows from the Urgent_Pill's rectangle (left 228, top 762, 150 x 68, radius 34) to the header's rectangle (0, 0, 390 x 250, radius 0 0 34 34), `ease-push`, with the shared `view-transition-name: go-now`.
   - 150 to 300: A's content fades out under the red. 220 to 400: B's content fades in.
   - From a Yes or Not sure answer, the shape starts from the tapped button's rectangle instead.
   - DV-S9 SHALL be usable within 1 second (dengue-vigil R9.4) whatever the animation state.
5. **T5 · Sheet rise (M5)** · 350 ms · frames 0, 70, 140, 210, 280, 350.
   - The scrim fades 0 to 1 (`ease-fade`) while the Sheet rises from translateY(100%) to 0 (`ease-push`). The Dock stays above both.
   - Close: the reverse in 250 ms.
   - Used by every Sheet: temperature, interval, bottle, More, reasons.

### Requirement U2-R51: Transitions T6 to T8

**Priority:** P2 · DESIGN-SPEC 7.2 · `film-T6.png`, `film-T7.png`, `film-T8.png`

#### Acceptance Criteria

1. **T6 · Logged: row in, undo toast drains (M15)** · existing undo window plus 400 · frames 0, 100, 200, 1200, 2700, 4200, 5200, 5400 (drawn with a 5 s window).
   - 0 to 300: the tapped tile flashes (brightness 0.9 to 1). 0 to 250: the new row slides down 14 px into the list and fades in. 0 to 200: the Toast rises 20 px and fades in.
   - 200 to (200 + window): the countdown ring drains linearly. At the end the Toast fades out in 200 ms.
   - Undo: the row collapses (height to 0 over 200 ms) and the Toast reads "Undone" for 1.5 s.
   - THE filmstrip times SHALL be matched with the window scaled to the existing undo window; the window itself SHALL NOT change.
2. **T7 · Home page to Today: the scene settles into its frame (M7)** · 900 ms · frames 0, 100, 200, 300, 450, 600, 750, 900.
   - 0 to 250: A's text fades out while B fades in.
   - 0 to 600: B's room scales from 1.42 to 1 (origin top center) and Bati settles from +70 px and scale 1.15 to its place (`ease-push`), with the window frame named `view-transition-name: room`.
   - 100 to 700: the scene sheet rises from +492 px to its place.
   - 450 to 750: the Ring and the Spark fade in. The Arc grows from 0 to its value over 600 ms (also used after DV-S3b).
   - 450 to 700: the Dock rises 16 px and fades in, replacing the Home_Page's sticky bar.
   - 550 to 800: the floating Top_Bar fades in.
3. **T8 · Feed started (WH)** · 700 ms · frames 0, 100, 200, 300, 400, 550, 700.
   - 0 to 200: the tile grid fades out and shrinks to 0.96. 0 to 150: the number block fades out. 0 to 400: the Dial crossfades to the dimmed state with the new feed arc. 0 to 600: the Ghost's Presence eases from its value to 0.15.
   - 150 to 400: "Feeding now" and the running time rise 14 px and fade in. 150 to 400: "Feed done" and "Switch" rise 24 px and fade in. 300 to 500: the Toast rises in.
   - "Feed done" reverses it: the buttons leave, the tiles return, and the Presence starts climbing again from the formula.

### Requirement U2-R52: Other moments

**Priority:** P1, except criterion 1 (P2) · DESIGN-SPEC 7.2 "Other moments (no filmstrip)"

#### Acceptance Criteria

1. (P2) Today scroll collapse (M13): as the scene sheet scrolls up, the Scene translates at 0.5x the scroll speed. WHEN the sheet's top passes y 120, a 56 tall compact bar SHALL fade in at the top: a 28 px ring with the Arc, the elapsed number 20/800, and the next-check time. Tied to scroll position, not time.
2. Elapsed number: on the first paint of Today it counts up from 0 to the value over 800 ms (M8). After that it updates each minute with a 300 ms vertical roll of the changed digits only.
3. Dock highlight: it slides between items over 200 ms (`ease-push`).
4. Check due: WHEN the Arc reaches full, Bati SHALL raise the clinic card (rotate the clipboard from 0 to 12 degrees and rise 6 px over 400 ms, `ease-pop`), once.
5. Now_Hand (WH): it steps each minute over 300 ms.
6. (Theme swap, 400 ms crossfade, is U2-R6.5, P0.)

### Requirement U2-R53: Ambient loops

**Priority:** P1 · DESIGN-SPEC 7.3

#### Acceptance Criteria

1. Every ambient loop SHALL be off under Reduced_Motion and paused when the tab is hidden.
2. Loops:

| Loop | Element | Motion | Cycle |
|---|---|---|---|
| Net sway | DV curtain drapes | skewX 0 to 0.6 degrees and back, origin top | 6 s, ease-in-out, alternate |
| Flame flicker | Bati flame | scaleY 1 to 1.06 and scaleX 1 to 0.97, origin flame base; inner flame opacity 1 to 0.85 | 1.6 s, alternate, with a 0.4 s offset between outer and inner |
| Glow breathe (night) | Ring glow | opacity 1 to 0.96 and scale 1 to 1.02 | 5 s, alternate |
| Star twinkle (night) | two of the four scene stars | opacity 1 to 0.4 | 3.2 s and 4.1 s |
| Spark | the Arc-tip Spark | halo scale 1 to 1.25, opacity 0.5 to 0.25 | 2.4 s, alternate |
| Dozing z | DV-S3 z marks | each rises 4 px (DESIGN-SPEC says 8; see criterion 4) and fades out, then restarts; second z 1.5 s later | 3 s |
| Ghost float | WH Ghost (body, face, candle together) | translateY 0 to −4 px | 4 s, ease-in-out, alternate |
| Mobile sway | WH mobile strings and their shapes | rotate −3 to 3 degrees around each string's top | 8 s, alternate; the three strings offset by 1.3 s |
| Candle flicker | WH candle flame | same as flame flicker | 1.5 s, alternate (DESIGN-SPEC says 1.4 s; see criterion 4) |

3. Ambient motion SHALL never change size or color with time and SHALL never signal anything.
4. THE design-language steering limits loops to cycles of 3 s or more and amplitude of 4 px or 4 degrees at most; steering beats DESIGN-SPEC (section 0, rule 2). A loop's cycle is its full period: an `alternate` loop of duration d has a 2d cycle. So the candle flicker runs at 1.5 s alternate (a 3.0 s cycle, DESIGN-SPEC's 1.4 s gives 2.8 s) and the dozing z rises 4 px (DESIGN-SPEC's 8 px exceeds 4 px). Logged in DECISIONS.

### Requirement U2-R54: Routes

**Priority:** P0 (`/hospital/` and `/sources/` P1) · DESIGN-SPEC 8

#### Acceptance Criteria

1. Dengue Vigil: `/` shows DV-S1 (desktop DV-S2); `/watch/` the tool (DV-S3 to DV-S12); `/demo/` the tool on the existing demo scenario, in the memory store, marked as demo; `/hospital/` DV-S9 as a page (P1); `/sources/` the verified quotes registry, read-only, both languages (P1).
2. Witching Hour: `/` shows WH-S1 (desktop WH-S2); `/tonight/` the tool (WH-S3 to WH-S9); `/demo/` the demo night that `?demo=1` opens today.
3. Judges SHALL reach a working tool in one tap from `/`.
4. THE existing demo moment links (dengue-vigil R16.4, witching-hour design 9) SHALL keep working under `/demo/`.

### Requirement U2-R55: Old links keep working

**Priority:** P0 · DESIGN-SPEC 8

#### Acceptance Criteria

1. DV `/?lang=en` SHALL go to `/watch/?lang=en`, and `/?lang=bn` to `/watch/?lang=bn`.
2. WH `/?demo=1` SHALL go to `/demo/`.
3. Unknown paths SHALL go to that app's `/`.
4. DV `/?demo` (the current DV demo switch in `main.ts`) SHALL go to `/demo/`, so the existing DV demo links keep working (added by Kiro; DESIGN-SPEC lists only the WH case).

### Requirement U2-R56: PWA and offline

**Priority:** P0 · DESIGN-SPEC 8

#### Acceptance Criteria

1. THE manifest `start_url` SHALL be the Tool_Route and `scope` SHALL be `/`.
2. WHEN `/` loads in `display-mode: standalone`, THE app SHALL go straight to the Tool_Route.
3. Every route SHALL reload offline. THE service worker SHALL precache each route's HTML and the fonts.
4. `/healthz` SHALL be unchanged.
5. Both apps use `base: "./"` today. Kiro picks Vite multi-page or `base: "/"`, teaches the in-house PWA plugin the new routes, and logs the choice in DECISIONS (choice: design section 4).
6. Network silence and the JS budget (tech steering) SHALL still hold: no third-party requests; at most 200 KB compressed JavaScript on first load per app.

### Requirement U2-R57: Links in docs

**Priority:** P0 · DESIGN-SPEC 8, 12.13

#### Acceptance Criteria

1. After deploy, THE links SHALL be updated in `README.md`, `docs/demo/LIVE-URLS.md`, `docs/demo/SHOT-LIST.md`, `docs/demo/RECORDING-CHECKLIST.md`, `docs/devpost/story.md` and `docs/devpost/testing-instructions.md` to the new routes.
2. Every linked live URL SHALL answer 200.

### Requirement U2-R58: Desktop tool view

**Priority:** P1 (not assigned in DESIGN-SPEC section 1; grouped with DV-S2 and WH-S2, logged) · DESIGN-SPEC 9

#### Acceptance Criteria

1. AT widths of 1024 px or more, THE 390 px app SHALL sit centered on the page background (DV wall gradient; WH radial glow), with no phone chrome.
2. The existing context aside stays on the right.
3. The Dock and Urgent_Pill are fixed to the bottom of the 390 column.

### Requirement U2-R59: New copy

**Priority:** P0 (each string ships with the screen that uses it) · DESIGN-SPEC 10

#### Acceptance Criteria

1. New strings SHALL have no em dashes. Existing keys keep their text.
2. Bangla in this table is a **DRAFT**: it SHALL ship with draft status and the draft mark until Koushik reviews it (clinical-safety; dengue-vigil R13.2, R13.3).

| Key (suggested) | English | Bangla (DRAFT) |
|---|---|---|
| dv.nav.today / check / log / more | Today · Check · Log · More | আজ · লক্ষণ · লিখুন · আরও |
| dv.today.since | since the fever came down, {weekday} {time} | জ্বর কমার পর, {weekday} {time} থেকে |
| dv.today.window | 24 h and 48 h: typical window (CDC), not a safe-after time. | ২৪ ও ৪৮ ঘণ্টা: সাধারণ সময়সীমা (CDC), এর পরেও ঝুঁকি থাকতে পারে। |
| dv.today.nextCheck | Next warning-sign check in {n} min | পরের বিপদ-লক্ষণ দেখা {n} মিনিট পরে |
| dv.today.nextCheckShort | Next check in {n} min | পরের দেখা {n} মিনিট পরে |
| dv.today.lastCheckLine | Last check {time} · every {n} min, your choice | শেষ দেখা {time} · আপনার ঠিক করা প্রতি {n} মিনিটে |
| dv.today.checkNow | Check warning signs now | এখন বিপদ-লক্ষণ দেখুন |
| dv.watch.startTitle | (existing `dv.break.confirm`) | (existing) |
| dv.watch.start | Start the watch | নজরদারি শুরু করুন |
| dv.check.progress | Answer what you see now · {name} · {a} of {t} | এখন যা দেখছেন তার উত্তর দিন · {name} · {t}টির মধ্যে {a}টি |
| dv.check.close | If any warning sign appears, seek care now. | কোনো বিপদ-লক্ষণ দেখা দিলে এখনই চিকিৎসা নিন। |
| dv.check.answerAll | Answer every item first | আগে সবগুলোর উত্তর দিন |
| dv.saved.title | Check saved, {time} | দেখা সংরক্ষিত, {time} |
| dv.saved.body | Added to the clinic card. Next check at {time}. | ক্লিনিক কার্ডে যোগ হয়েছে। পরের দেখা {time}-এ। |
| dv.saved.back | Back to Today | আজ-এ ফিরুন |
| dv.go.none | Go to hospital now if you are worried | চিন্তা হলে এখনই হাসপাতালে যান |
| dv.go.call | Call {n} | {n}-এ কল করুন |
| dv.go.cardRow | Open clinic card · As of {time} · English and Bangla | ক্লিনিক কার্ড খুলুন |
| dv.toast.logged | {event} logged, {time} | {event} লেখা হয়েছে, {time} |
| dv.toast.undone | Undone | বাতিল হয়েছে |
| dv.card.pending | Bangla: translation pending review | বাংলা: অনুবাদ পর্যালোচনার অপেক্ষায় |
| dv.card.copyText | Copy text | লেখা কপি করুন |
| dv.card.print | Print | প্রিন্ট |
| dv.temp.hint | One tap per digit group | প্রতি অঙ্ক-দলে এক ট্যাপ |
| dv.med.anywayNote | Logging anyway asks why, and the clinic card shows it. | (draft) |
| dv.more.* | Patients and family · Handoff summary · Move to another phone · Settings · About and sources | রোগী ও পরিবার · হস্তান্তরের সারাংশ · অন্য ফোনে নিন · সেটিংস · পরিচিতি ও সূত্র |
| dv.watch.chooseInterval | Choose how often to check | কতক্ষণ পরপর দেখবেন বেছে নিন |
| dv.vomit.withBloodShort | With blood | রক্তসহ |
| dv.home.* | Keep watch at home, day and night. · Open the watch · Try the demo: Day 4, the fever breaks · What it does · What it does not do · Counts the hours after the fever comes down · The time when warning signs usually appear, with the CDC and WHO words beside it. · Asks the warning-sign questions · Any Yes or Not sure sends you to Go to hospital now. · Makes a clinic card · Every fact with its time, in English and Bangla, to show at the hospital. · Works offline · Install · Sources · Not medical advice and not a medical device. Kiroween 2026, built with Kiro. | বাড়িতে ডেঙ্গু রোগীর পাশে, দিনে ও রাতে। (hero line); the rest is draft |
| wh.nav.tonight / night / medicine / more | Tonight · Night · Medicine · More | (English only) |
| wh.help.pill | Get help now | |
| wh.feed.done / switch | Feed done (existing `wh.type.feed_end`) · Switch | |
| wh.toast.started | {event} started, {time} | |
| wh.bottle.log | Log bottle, {amount} · Log bottle | |
| wh.home.open | Open tonight | |
| wh.legend | feeds · diapers · sleep | |

3. Words never used: safe (except in the required "not a safe-after time"), normal (about the person), well, fine, all clear, recovered, likely, risk, score, diagnosis (except in "does not diagnose").
4. New copy SHALL pass the copy lint and the citation check: no new clinical text outside the registry.

### Requirement U2-R60: References

**Priority:** P1 · DESIGN-SPEC 11

#### Acceptance Criteria

1. Every reference used SHALL be logged in `docs/design/references.md` as a link plus what was taken, for ideas only. No screen, icon, illustration, character or brand mark is copied, and no Mobbin image is committed (tools steering).
2. Motion sources stay in `docs/design/ui-v2/MOTION-RESEARCH.md`.

### Requirement U2-R61: Acceptance evidence

**Priority:** P0 (items for P1 and P2 screens apply when those screens ship) · DESIGN-SPEC 12

#### Acceptance Criteria

Each PR SHALL carry evidence for the checks it touches:

1. Live e2e green for both apps, including the new nav journeys (Settings, Handoff and Transfer through More).
2. Visual parity: for every P0 and P1 screen, a live screenshot at its PNG size, saved side by side with the PNG as `docs/design/ui-v2/compare/{id}.png`; the critic scores layout, type, color, spacing and character 1 to 5 each. P0 needs at least 4 in all five; P1 at least 3.
3. Motion parity: for T1 to T5 (and T6 to T8 if built), an e2e test pauses the animations at each filmstrip time (`document.getAnimations()` and `currentTime`), screenshots, and saves `compare/film-T{n}.png` next to the strip. The critic checks order and positions.
4. 360 x 640: nothing scrolls sideways; no Dock label is truncated (English and Bangla); DV-S4's primary button top is at y ≥ 384 and visible above the Dock; every WH tile top is at y ≥ 384.
5. Urgent_Pill: visible and one tap from every route, screen and Sheet (an e2e loop). DV shows both languages (R9.6).
6. Contrast: every pair in DESIGN-SPEC section 3 passes in the data test. Axe shows 0 serious or critical issues on every screen, in day and night, English and Bangla.
7. Touch targets: primary at least 56 x 56; others at least 48 x 48; Dock items at least 48 x 52.
8. Bangla: offline, ডেঙ্গু, হাসপাতালে, বিপদ-লক্ষণ, ক্ষুদ্র and প্রস্রাব render in Baloo Da 2 (headings) and Noto Sans Bengali (body) with no visible hasanta; the elapsed number's width does not change between ১১:১১ and ৮৮:৮৮. With a screenshot.
9. Unit and property tests: the worked examples above become test cases (design section 7).
10. Reduced motion: with `prefers-reduced-motion: reduce`, `document.getAnimations()` is empty after each transition trigger, and the ambient loops are absent. Checked in e2e.
11. Budgets: JS stays within the existing gzip budget. Fonts are listed separately with their sizes.
12. Copy: no em dashes in the UI, README or Devpost (copy lint); no new clinical text outside the registry (citation check); new Bangla is flagged draft.
13. Links: README, demo docs and Devpost docs point to the new routes. Live URLs answer 200.

## Kiro review log

Format: `date time (Asia/Dhaka) | requirement ids | change | why | impact on design or tasks`.

2026-12-03 16:07 | all | Created from DESIGN-SPEC sections 1 and 3 to 12 (task UI2-02). Every requirement cites its section and PNG or filmstrip. Numbers, colors, easings and copy copied exactly; Bangla marked DRAFT. | UI v2, Koushik's decision 2026-12-03. | design.md and tasks.md created in the same change.
2026-12-03 16:07 | U2-R34, U2-R39, U2-R47 | Priority P0 for DV-S8 Log, DV-S12 More and WH-S8 More, although their DESIGN-SPEC section 6 headers say P1. | Task UI2-02 says to use section 1's priorities exactly; section 1 makes them P0 so nothing becomes unreachable. | Run D. DECISIONS 16:07.
2026-12-03 16:07 | U2-R17, U2-R52.1, U2-R58 | Priorities assigned where section 1 is silent: SK-10 loader P2, scroll collapse P2, desktop tool view P1; SK-6, SK-7 and the theme crossfade follow the P0 screens that need them; SK-9 follows DV-S7c (P1). | Section 1 does not list them. | Runs C, J, L. DECISIONS 16:07.
2026-12-03 16:07 | U2-R53.4 | Candle flicker 1.5 s alternate instead of 1.4 s; dozing z rises 4 px instead of 8 px. | Steering (design-language, as changed today) limits loops to cycles of 3 s or more and 4 px; steering beats DESIGN-SPEC. | Task U2-I05. DECISIONS 16:07.
2026-12-03 16:07 | U2-R55.4 | Added DV `/?demo` redirect to `/demo/`. | DV's current demo switch is `?demo`; "old links keep working" covers it. | Task U2-E05.
2026-12-03 16:07 | U2-R31.6 | `answers` keeps its current meaning in code (every flagged item, Yes or Not sure, with `unsure` the subset), although DESIGN-SPEC describes it as "ids answered Yes". | DESIGN-SPEC itself says to keep the fields "with their current meaning"; `eventTypes.ts` documents that meaning. | P-U2-8; task U2-C06. DECISIONS 16:07.
2026-12-03 16:07 | U2-R48.5, U2-R35.5 | Guard rails added: no oz conversion rule without an existing unit field; the temperature wheel stays in the existing field range. | witching-hour design 12 and dengue-vigil R3.1 forbid inventing a rounding or threshold. | Tasks U2-K01, U2-K06.
2026-12-03 16:07 | U2-R59.4 | Noted the Bangla "safe" negation in `dv.today.window` for Koushik's review and for change control if the forbidden-word test flags it. | dengue-vigil R15.3 vs R3.4's mandated label. | Task U2-C05.
2026-12-03 19:30 | U2-R59.4, dv.today.window | Replaced the Bangla draft "এর পরে নিরাপদ বলে ধরে নেবেন না।" with "এর পরেও ঝুঁকি থাকতে পারে।" (still DRAFT for Koushik's Bangla review; English unchanged). Removed U2-R59.4 (the নিরাপদ exception) and renumbered the old R59.5 to R59.4. No R15.3 exception is needed. | Koushik's decision 2026-12-03: avoid the R15.3 forbidden word নিরাপদ; same meaning. | DESIGN-SPEC 5.4 and 10, task U2-C05.
2026-12-03 23:03 | U2-R3.6, U2-R3a | DV revision R2 | Koushik approved the new DV design 2026-12-03.
2026-12-04 00:24 | U2-R3.6, P-U2-15 | Test ui2-colors "no token is pure white": DV day may use #FFFFFF only for surface, hero, dock, btnInk, onUrgent and cut; every other DV token and every WH token stays non-white. "no source file contains #FFF": exempts apps/dengue-vigil/src/tokens.ts only. The "category colors" test is gone with the category colours. | DV revision R2 | apps/dengue-vigil/test/ui2-colors.test.ts.
2026-12-04 00:24 | U2-R3.3, P-U2-14 | Test ui2-contrast: the pairs and values of DV-REVISION 1 (tolerance 0.05), the night Go header 7.66, ink3 as decorative only. | DV revision R2 | apps/dengue-vigil/test/ui2-contrast.test.ts.
2026-12-04 00:24 | U2-R20, P-U2-3 | Test ui2-bati: the P-U2-3 block and the "one oil colour" test are deleted; sizes are 103 (ring 184), 92 (ring 164) and 150 (saved); new: Bati's fills are only ink, cut, flame and flameCore, and a property that Bati stays lit at every elapsed time. | DV revision R2 | apps/dengue-vigil/test/ui2-bati.prop.test.ts.
2026-12-04 00:24 | U2-R19, P-U2-2 | Test ui2-today: `v.oil` dropped from the "before" tuple; the Spark example is now a = 0.70 gives (16.3, 127.2) +/- 0.1 on r 88 around (100, 100); the copy test also covers the new keys except dv.today.window, whose required "not a safe-after time" is covered by catalog.test.ts. | DV revision R2 | apps/dengue-vigil/test/ui2-today.prop.test.ts.
2026-12-04 00:24 | U2-R21, P-U2-4, P-U2-19 | New test ui2-timeline.prop.test.ts (FC_RUNS, 1,000 in the full suite). The 52.3 h example is checked at 0.051 points: the exact 48 h position is 74.65%, which the spec prints as 74.6. | DV revision R2 | apps/dengue-vigil/test/ui2-timeline.prop.test.ts.
2026-12-04 00:24 | U2-R9, U2-R10.2 | e2e ui2-frame: one new DV check (pill 56 tall, centred above the dock). DV e2e specs that addressed the removed Today parts were pointed at their new places: the log buttons and the urine and vomit counters are on the Log tab (p0, journeys, ui2-reach, lang), the first check is on the Check tab (journeys), the top row has one language pill (lang, ui2-reach), the people switcher is behind the top-row person button (subjects, ui2-reach), the pill keeps its icon at 360 and sits above the dock (polish), Figtree replaces Baloo (ui2-look; Noto Sans Bengali digits are one width, so the unboxed control now expects equal widths). catalog.test.ts allows the one required phrase "not a safe-after time" (dengue-vigil R3.4). New e2e apps/dengue-vigil/e2e/ui2-today.spec.mjs measures 12.4. | DV revision R2 | Listed specs.
2026-12-04 07:55 | DV-S3 notes, U2-R3a | Koushik's decision 2026-12-04: note-level alerts, including the cited Q-006 note, stay on Today below the main content (DESIGN-SPEC 5, notes below). They do not move to More, because the note is cited clinical guidance for days 3 to 7 and More hides it. DV-REVISION 4 items 1 and 3 changed to say so. | Koushik's decision 2026-12-04. | Implemented by UI2-06 (ui.notesInScreen); no further code change.
2026-12-04 12:00 | PENDING S2, U2-R7, U2-R22, U2-R23, U2-R40, U2-R42, U2-R43 | Resolved PENDING S2 (the ghost): the ghost is `assets/wh/ghost.svg`, always solid cream. Presence (R2.2, same formula, same worked values 0.15, 0.40, 0.575, 1.00) now drives only the glow behind it (radius and opacity) and the candle halo, not the body opacity. WH look rewritten as the DV R2 family (WH-REVISION.md): Figtree, Newsreader italic, Fredoka 600 for big numbers, DV night and day tokens, theme picker, dock above, new dial and mobile. DESIGN-SPEC 3.5, 5.5 and 5.6 now point to WH-REVISION. | Koushik's decision 2026-12-04. | design.md P-U2-6 and tasks U2-H01 to U2-H04, U2-E04 follow; code in task UI2-WH1.
2026-12-04 14:10 | U2-R9, dengue-vigil R15.1, R2.3 | Dengue Vigil banner shows only due and urgent alerts on every screen. Info alerts (the Q-006 Note) show on Today only (notesInScreen). Go header icon sits between the back button and the language pill so both call rows end above the hospital pill at 390x844. Settings title at x 20. | Designer round 2: Note and Demo bar pushed inner screens down (Bati at y 240, call rows under the pill) | Strengthens: no text removed where a requirement shows it; Today still carries the Note
2026-12-04 19:03 | U2-R10.1 | C-01, done by Claude (Anthropic) at Koushik's request, not Kiro. Witching Hour first run has no Dock: the Urgent_Pill takes the Dock's place and the bottom fade is hidden. Before, pill and fade covered Start at 390x844 and 360x640. No requirement text changed. | The pill must be on first run without covering the first-run control. | apps/witching-hour/src/screensCss.ts (moved to the skeleton by C-03); PR #76.
2026-12-04 19:38 | U2-R10.1, U2-R12.1 | C-03, done by Claude (Anthropic) at Koushik's request, not Kiro. The no-Dock rule moves to the skeleton, so Dengue Vigil gets it too. U2-R12.1 places the Toast for a screen with a Dock; with no Dock, the Toast now sits 8 px above the Urgent_Pill, and an app's own toast placement still wins. No requirement text changed. | DV first run at 360x640: Start touched the pill and the offline-ready toast covered Start. | skeleton/ui/styles.ts; PR #77; deployed 19:49; bounding-box check clean on both apps, en and bn, day and night, 390x844 and 360x640.
