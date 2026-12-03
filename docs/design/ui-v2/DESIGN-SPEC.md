# Vigil Kit UI v2: design spec for Kiro (final)

> In this repository, the spec's `final/` folder is `docs/design/ui-v2/screens/` and its `motion/` folder is `docs/design/ui-v2/motion/`. The folders it says never to open are not in this repository.

> **Dengue Vigil revision R2 (Koushik, 2026-12-03).** For Dengue Vigil, [DV-REVISION.md](DV-REVISION.md) overrides sections 3, 5.1 to 5.4 and the Dengue Vigil parts of 6, 7 and 12. Witching Hour is unchanged.

Written 2026-12-03 (Asia/Dhaka). Koushik chose the direction from his own Mobbin research. Claude (Anthropic) drafted these mockups and this spec at his request. **Kiro writes all code.** This spec says what must be true and gives every number. Kiro decides how to build it.

This version replaces the earlier v1 spec completely. Ignore any copy of v1 and the folders `screens/` and `lively/`.

## 0. How to use this folder

| Path | What it is | Kiro may |
|---|---|---|
| `DESIGN-SPEC.md` (this file) | The authority for every number, token, string, motion and behavior | Copy into the repo at `docs/design/ui-v2/DESIGN-SPEC.md` and follow it |
| `final/*.png` | The visual target for each screen, rendered at 2x. A 780 x 1688 PNG is a 390 x 844 phone; 720 x 1280 is 360 x 640; 2560 x 1600 is 1280 x 800 desktop. Files ending `-guide` show a dashed purple line at y = 384 (the top of the bottom 40% at 360 x 640). That line is not part of the design | Copy into `docs/design/ui-v2/screens/` (skip files starting with `_`). Open each one before building that screen |
| `motion/film-T1.png` to `film-T8.png` | Filmstrips: each transition frozen at exact milliseconds, left to right | Copy into `docs/design/ui-v2/motion/`. Match each frame |
| `MOTION-RESEARCH.md` | Where each motion pattern comes from (Mobbin videos) | Copy into `docs/design/ui-v2/`. Reference only |
| `source-not-for-kiro/` | The HTML, CSS and JS used to draw the mockups and filmstrips | **Never open, copy, or adapt.** It is outside code. Implement from the PNGs and this spec only |
| `screens/`, `lively/`, `v3/`, `fonts/` | Older rounds and the font comparison | Do not use |

Rules for the mockups:

1. The PNGs show sample data (Rahim, Ma, Sam, times, amounts). Real screens show the user's data from the existing stores and projections.
2. **Precedence:** a verified quote or a steering rule beats this spec; this spec beats a PNG. When they disagree, log it in `docs/run/DECISIONS.md` with what you chose and why, then continue.
3. Kiro draws its own icons, lantern, ghost, room and dial as inline SVG from the geometry in section 5. Match the size, shape, colors and meaning. Do not trace the PNGs pixel by pixel; follow the numbers.
4. Clinical text comes only from the registry (`docs/clinical/quotes.json` and the existing catalogs), word for word. Anything in a mockup that looks clinical is a placeholder for the registry text named in this spec.
5. **Screens with no mockup** keep their current structure and content, and take the new tokens, fonts and SK components: first run, patient setup, patient picker, handoff, transfer, settings, About, "Why am I seeing this?", the add-plan form, the 7-day crying view, the WH temperature sheet, `/sources/`. Each gets the SK-8 top bar, the SK-2 dock with no item active, and the SK-3 urgent pill.

## 1. Scope, priority and fallback

The Crew finishes before the **G7 freeze, 2026-12-04 18:00 Asia/Dhaka**.

| Priority | Work |
|---|---|
| **P0** | Section 2 change control · SK-1 to SK-5 and SK-8 (frame, dock, urgent pill, sheet, toast, top bar) in the skeleton, used by both apps · DV look (tokens, fonts, themes) · DV-S3, DV-S4, DV-S5, DV-S6 Today in every state · **DV-S8 Log, DV-S12 More and WH-S8 More** (so nothing becomes unreachable when the dock lands) · DV-S1 and WH-S1 home pages with routes and old-link redirects (section 8) · README, demo docs and Devpost links |
| **P1** | DV-S3b watch start, DV-S7 check (all three states), DV-S9 Go to hospital now, DV-S10 clinic card · WH look (Fredoka, category colors) · WH-S3 Tonight dial, WH-S4 feeding · transitions T1 to T5 · ambient loops (section 7.3) · DV-S2 and WH-S2 desktop |
| **P2** | DV-S8b temperature sheet, DV-S11 medicines, WH-S5 night log, WH-S6 medicine, WH-S7 Get help now, WH-S9 bottle · transitions T6 to T8 |

**Nothing may become unreachable.** Until a screen's redesign lands, its dock item or More row opens the existing screen inside the new frame (SK-1, SK-8, dock and urgent pill). Every existing log action, screen and setting must stay reachable in at most two taps at every merge. The QA lane checks this list at each merge: DV temperature, urine, vomit, vomit with blood, fever break, warning-sign check, medicine dose and override, clinic card, patient picker and setup, handoff summary, transfer, settings (language, theme, digits, check interval), About and sources, demo; WH feed left, right, bottle, feed done, wet and dirty diaper, sleep starts, woke, crying, calm again, temperature, medicine dose and override, plan, handoff, transfer, birth date, About, demo.

**Fallback, decided now:**

- If P0 is not green on live by **2026-12-04 15:00**, ship only this minimum and park the rest in RUN-STATE: the shared dock, the urgent pill, both home pages and the routes.
- Never deploy a red build. If a deploy fails or live e2e goes red, roll back to the last green deploy and keep it live.
- `/hospital/` and `/sources/` as standalone pages are P1, not P0. Go to hospital now stays reachable from every screen as a layer (it already is).

## 2. Rule changes Kiro makes first (spec change control)

Each change goes through the owning spec's "Kiro review log" with the reason "UI v2, Koushik's decision 2026-12-03". Requirement IDs below are the real headings in the repo.

| Where | Today | Change to |
|---|---|---|
| `.kiro/steering/design-language.md`, shared rule 2 ("dim, warm, low-glare palettes: no pure white, no large bright fills") | Applies to every theme | Applies to **night** themes. Dengue Vigil may also have a light **day** theme, with no pure white (`#FFFFFF`) and no full-screen flash. Default theme is Auto (section 3.4) |
| `design-language.md`, shared rule "Motion is slow and meaningful, never decorative churn" | Motion barely allowed | Add: "The allowed motion is listed in DESIGN-SPEC section 7: screen transitions of 150 to 900 ms that show where things go, and slow ambient loops (cycles of 3 s or more, amplitude of 4 px or 4 degrees at most) on the app's character. Everything else is static. Under reduced motion nothing moves." |
| `design-language.md`, Dengue Vigil palette cell | "for example ink/indigo and bone" | "Warm paper and deep green by day, green-black and mint at night, with kantha running-stitch details and one color per record type; red only for warning signs and Go to hospital now" |
| `design-language.md`, Dengue Vigil signature cell | "hourglass or a lantern" | Keep the lantern. Add: "Bati, a hurricane lantern in a Bangladeshi window with mosquito-net curtains. Its oil gauge shows elapsed time since the fever came down. It never changes color at 24 h or 48 h." |
| `design-language.md`, Witching Hour column | Unchanged | Add to Signature: "The ghost sits inside a night dial from 8 pm to 8 am that shows tonight's feeds, diapers and sleep." |
| `.kiro/steering/tools.md`, Mobbin row | Optional, capped | "Mobbin is required in the design lane for every design work item. Pick reference apps from Mobbin's Health & Fitness Top rated and Most popular lists first. Log each reference as a link plus what was taken. Never commit Mobbin images." |
| `.kiro/specs/dengue-vigil/requirements.md` R14.1 | "ink and indigo with bone text, a lantern or hourglass motif" | "the UI v2 tokens in DESIGN-SPEC section 3 and the lantern motif Bati (it replaces the hourglass); red only for urgent Alerts, Go_Now and the small hospital icon beside the 'If in doubt, go to hospital now' line" |
| same, R14.3 | Unchanged in meaning | Add: "The lantern's oil gauge drains linearly with elapsed time and never changes color. The watch ring's arc shows the share of the caregiver's own check interval that has passed since the last completed check." |
| same, R14.5 | "Motion SHALL stop under reduced-motion and be slow otherwise" | "Motion SHALL stop under reduced motion. Otherwise ambient loops are slow (cycles of 3 s or more) and screen transitions last 150 to 900 ms, per DESIGN-SPEC section 7." |
| `.kiro/specs/witching-hour/requirements.md` R9.1 | "candlelit identity... (near-black, ember red and amber, candle glow, the ghost)" | Keep. Add: "Typeface Fredoka. Category colors for feeds (amber), diapers (teal) and sleep (lavender), each with a word and an icon." |
| `.kiro/specs/witching-hour/design.md`, typography | Fraunces and Plus Jakarta Sans | Fredoka (section 3.5). Remove the two old font packages from Witching Hour and from `docs/THIRD-PARTY.md` |
| `.kiro/specs/vigil-skeleton/requirements.md` R11 (Night UI primitives) | Lists primitives, no navigation rule | Add **R11.6**: "THE Vigil_Core SHALL provide a dock primitive: at most 4 destinations plus a More sheet, and a separate urgent pill beside it (DESIGN-SPEC SK-2 and SK-3). The shared e2e SHALL reach Settings, Handoff and Transfer through More." |
| same, R16.6 (help slot above any bottom navigation) | Help slot above the nav | "The help slot is the urgent pill, beside the dock pill, at least 56 x 56." |
| `docs/PROVENANCE.md` "No code, tests, or assets were prepared outside Kiro" | Unchanged | Keep it true: the mockups and filmstrips are design references under `docs/design/`. Nothing from them ships in a build |

**Implementation gap, not a rule change:** DV R4.2 already requires "yes", "no" or "not sure" for each item. The current check has no "No" button. DV-S7 adds it.

## 3. Look and tokens

### 3.1 Dengue Vigil colors

All values are hex. Ratios are WCAG 2.2 contrast, computed by Claude on 2026-12-03 with the WCAG relative-luminance formula. Body text needs 4.5:1; large text and UI marks need 3:1. Kiro re-checks every pair in the existing data test.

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
| thread | `#2B7350` | `#7CCB9F` | Filled kantha stitches (timeline fill, check progress, numbers done) |
| stitch | `#B5AE97` | `#56604F` | Unfilled kantha stitches, ring track (decorative) |
| gold | `#D9A23A` | `#E8BE62` | Decorative stitch lines (sheet top, quote rule, card inner border) |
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

**Category colors (one per record type; always with an icon and a word):**

| Category | Day text / tile | Night text / tile | Icon |
|---|---|---|---|
| Temperature (apricot) | `#96480F` / `#FCE5CE` | `#F5B27A` / `#3A2716` | thermometer |
| Urine (sky) | `#22678A` / `#DDEEF6` | `#8DCBE6` / `#17303C` | droplet |
| Vomit (lilac) | `#5E4590` / `#ECE4F5` | `#C7B3F0` / `#2B2340` | bowl |
| Medicine (mint) | `#22704B` / `#DFEFE2` | `#8FD6AE` / `#1B3327` | capsule |
| Warning-sign check (butter) | `#875800` / `#F7E8C6` | `#E8BE62` / `#33291A` | shield with check |

**Checked pairs (day / night):** text on bg 14.5 / 15.6 · muted on bg 5.8 / 8.3 · muted on surface 6.4 / 7.6 · accent text on bg 5.1 / 9.6 · on-accent on accent 5.5 / 9.6 · due-text on due-tint 5.1 / 7.5 (night: text on due-tint 12.0) · urgent-text on bg 5.8 / 8.1 · on-urgent on urgent 6.1 / 8.3 · on-toast on toast 14.5 / 15.6 · line-strong on bg 3.1 / 4.7 · thread on bg 5.1 / 9.6 · category text on its tile: temperature 5.3 / 7.8, urine 5.2 / 7.8, vomit 6.2 / 7.9, medicine 5.0 / 8.0, check 5.1 / 8.1 · text on any category tile at least 13.3 / 11.6.

**Decorative only (below 3:1 on purpose):** `stitch` on bg (2.0 day, 2.8 night). It draws the unfilled track. Meaning is carried by the `thread` fill (5.1 / 9.6), the now dot and the text labels, never by the track.

**Urgent red appears only on:** the DV urgent pill, the DV-S9 header and its reasons border, urgent alerts, the small hospital icon before "If in doubt, go to hospital now", and the WH Get help pill and WH-S7 marks. Nowhere else, in either theme. A "Yes" answer in the check does not turn red: it opens DV-S9 at once.

**No pure white** (`#FFFFFF`) anywhere in either app, day or night. The lightest value is `#FFFDF6`.

### 3.2 Dengue Vigil type

- **Latin: Baloo 2** (variable, `wght` 400 to 800). **Bangla display: Baloo Da 2** (variable, `wght` 400 to 800). **Bangla body: Noto Sans Bengali** (variable, `wght` 100 to 900; use 500 to 800).
- **License:** all three are OFL-1.1 (Google Fonts repository). Bundle them through npm Fontsource packages (`@fontsource-variable/baloo-2`, `@fontsource-variable/baloo-da-2`, `@fontsource-variable/noto-sans-bengali`) the same way DS-DV bundled the current fonts: one woff2 per needed subset, precached, no package CSS. Verify each package name and license on npm before adding. If one does not exist, self-host the woff2 from the google/fonts repository instead and log it. Update `docs/THIRD-PARTY.md`. Remove the old DV font packages.
- **Which Bangla face where:**
  - Baloo Da 2: Bangla in H1, H2, buttons, the big elapsed number, tile values, the wordmark, the urgent pill's main line.
  - Noto Sans Bengali: all other Bangla (body, small text, citations, Bangla lines under English items, card labels, the pill's small second line, chips, dock labels).
- **Bangla digits in the elapsed number must not jitter.** Baloo Da 2's Bangla digits have different widths (measured: ৮৮:৮৮ is 22 px wider than ১১:১১ at 44 px). Draw each digit of a ticking number in its own fixed-width box: width 0.62 em, centered. Apply this to every number that updates while on screen (DV elapsed time, WH timers). Latin digits use `font-variant-numeric: tabular-nums`.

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

**Bangla rules:** no letter-spacing; no uppercase; real weights only (`font-synthesis: none`); line height at least 1.45 for one-line components and 1.6 for body; never truncate inside a grapheme cluster (use `Intl.Segmenter`); no underline on Bangla link text (mark links with color and an icon instead).

### 3.3 Shape and space (both apps)

- Radii: sheet top 28 (DV scene sheet 30), dock and urgent pill 34, cards 24, tiles 22, answer buttons 18, chips and buttons 999, alerts 20, icon tiles 14.
- Spacing scale: 4, 6, 8, 10, 12, 14, 16, 18, 22, 24, 32. Page gutter 16 (12 at 360 px).
- **Kantha stitch:** a dashed stroke, dash 7 and gap 6 for lines, 1.5 px dashed inner border 4 px inside tiles and cards at 30% opacity of the tile's text color. It marks DV's ring track, the timeline, the scene-sheet top edge (gold, 2 px, 80% opacity), quote rules (3 px gold), card inner borders (gold, 55%) and the check progress.
- Icons: 24 grid, 1.8 stroke, round caps. Kiro draws its own set: today, check (shield with tick), log (rounded plus), more (three dots), hospital (house with cross), phone, card, capsule, thermometer, droplet, bowl, clock, handoff (two arrows), send, gear, book, moon, person, plus, tick, back, chevron, bottle, breast left, breast right, diaper, sleep, cry, help (triangle with mark), list, install, offline.

### 3.4 Themes (DV)

- Day and night share one layout; only tokens and the scene change (section 5.1).
- Setting in More, then Settings: **Day / Night / Auto** (default Auto).
- **Auto = night** when `prefers-color-scheme: dark` **or** the local time is from 18:00 up to 06:00. Otherwise day. Re-evaluate every minute and on visibility change. Crossfade the swap over 400 ms (instant under reduced motion).

### 3.5 Witching Hour look

- **Font: Fredoka** (variable, `wght` 300 to 700), OFL-1.1, via `@fontsource-variable/fredoka` (verify on npm). Display weight 600, body 400 to 500. It replaces Fraunces and Plus Jakarta Sans.
- Tokens (keeps the candlelit palette): bg `#14100D`, surface `#1F1915`, s2 `#2A221C`, line `#3A2F27`, line-strong `#6F5D50`, text `#F3E7D9`, muted `#C2AE9A`, accent `#F2A65A`, on-accent `#14100D`, accent-tint `#3A2A1B`, due `#E8B04F`, due-tint `#33261A`, urgent `#FF9580`, urgent-tint `#3A1D17`, toast `#F3E7D9` with `#14100D` text, scrim `rgba(5,3,2,.62)`.
- Category colors (text / tile): feed `#F8C48C` / `#3B2A1B` (8.7), diaper `#9FD6CC` / `#1C302E` (8.6), sleep `#C6B6F2` / `#29233F` (8.1), temperature `#F5B27A` / `#3A2616` (7.9), medicine `#E8B04F` / `#33261A` (7.5).
- Checked: text on bg 15.5, muted on bg 8.8, muted on surface 8.1, accent on bg 9.4, bg text on accent 9.4, urgent on bg 8.9, urgent on surface 8.2, bg text on feed color 12.0, dial labels on the dial track 6.1.
- No pure white, no large bright fills. Bright fills allowed only on buttons up to 64 tall.
- Type: wordmark 20/600; H1 30/600; timer 52/600, units 24 (360 px: 40); eyebrow 12/600 uppercase, tracking 0.05em; tile label 14/500; dock label 11.5/500.

## 4. Shared skeleton components (both apps)

Sizes are CSS px at a 390 px wide viewport unless stated. Minimum width 360. Phone layout up to 600 px; above that, section 9.

### SK-1 Page frame

- One scroll region: the whole page. No horizontal scroll at 360.
- Gutter 16 (12 below 380 px). Gap between blocks 12. Bottom padding = 120 plus `env(safe-area-inset-bottom)`, so content clears the dock.

### SK-2 Dock

- Fixed. Left and right 12, bottom 14, plus safe-area insets. At 360 x 640: left and right 10, bottom 10.
- **Pill:** height 68 (60 at 360 x 640), radius 34 (30), background `dock`, 1 px `line` border, `dock-shadow`. 8 px gap (6 at 360) to the urgent pill.
- **Items:** exactly 4, evenly spaced. DV: Today, Check, Log, More. WH: Tonight, Night, Medicine, More. Bangla DV: আজ, লক্ষণ, লিখুন, আরও.
- **Item:** hit area at least 48 wide x 56 tall (48 x 52 at 360 x 640). At 360 x 640 the pill padding is 4, the DV urgent pill drops its icon (min-width 124) and the WH pill is min-width 112, so each item gets at least 48. Icon 22, label 11.5, 3 px gap, one line, never truncated.
- **Active item:** a pill behind it, `dock-on`, radius 28, `text` color, `aria-current="page"`. Inactive: `muted`.
- **More** opens the More sheet (SK-4); it is not a page.
- `nav` with `aria-label` "Main".

### SK-3 Urgent pill

On every tool screen, every sheet (above the scrim), first run, About, the demo and the home pages.

- **DV:** height 68 (60 at 360), radius 34, min-width 150 (142 at 360), padding 0 12 0 11, filled `urgent`.
  - Content: hospital icon 22, then two stacked lines with 1 px gap:
    - Line 1 in the language in use: "Go to hospital now" (Baloo 2 13.5/800, line height 1.08, wraps to two lines at max-width 96) or "এখনই হাসপাতালে যান" (Baloo Da 2).
    - Line 2 in the other language, smaller: Noto Sans Bengali 10.5/600 "এখনই হাসপাতালে যান", or Baloo 2 10.5/600 "Go to hospital now". This meets R9.6.
  - Below 380 px wide: no icon, min-width 124, padding 0 10.
  - Opens DV-S9 with T4.
- **WH:** height 68, radius 34, min-width 118, `surface` fill, 2 px inside ring `urgent`, `urgent-text` "Get help / now" 14/600 with the help icon. While an urgent alert is open, or on WH-S7 itself, the fill is `urgent-tint`. Opens WH-S7.
- Opens in one tap, offline, within 1 second. Never covered by a sheet or scrim (z-order above sheets).

### SK-4 Sheet

- Bottom sheet, top radius 28, padding 10 top, 18 sides, 104 bottom (so the dock stays visible below it).
- Grabber 40 x 5, radius 3, `line-strong`.
- Sheet header: a 44 x 44 icon tile (radius 14) in the category's tile and text colors, then H2 and a small line, then any segmented control right-aligned.
- Scrim `scrim` covers content only. The dock and urgent pill stay above it and stay usable.
- Closes on scrim tap, Back and swipe down. Focus moves into the sheet and back to the opener.
- Opens with T5 (section 7).

### SK-5 Undo toast

- Floating: left and right 24, bottom 96, height 52, radius 26, `toast` background, `on-toast` text 14 (bold for the event name).
- Left: a 30 x 30 **countdown ring**, a circle of radius 12.5 and stroke 2.5. Track is `on-toast` at 20%. The arc is accent (DV night `#7CCB9F`, DV day uses `#7CCB9F` on the dark toast, WH `#B5651D` on the light toast). It starts full at 12 o'clock and drains clockwise, linearly, over the **existing undo window**; the window does not change. Inside, a tick, stroke 2.2.
- Text: "**{event}** logged, {time}" (DV) or "**{event}** started, {time}" for feeds (WH).
- Right: Undo button, 40 tall, radius 20, `toast-btn`.
- One toast at a time; a new log replaces it. `role="status"`.

### SK-6 Buttons, chips, rows, segmented control, fields

- **Primary button:** 56 tall (64 on WH-S4), radius 999, `accent` fill, `on-accent` 16/700, 20 px icon left of the label.
- **Disabled primary:** `s2` fill, `muted` text, `aria-disabled="true"`. Turns enabled with a 200 ms color fade (M6).
- **Secondary:** transparent (on DV sub-screens, `surface`), 1.5 px inside border `line-strong`, `text` color.
- **Chip:** 40 tall (48 hit), radius 999, `surface`, 1 px `line`, 14/600, 16 px icon. On the scene, chips are "glass": `surface` at 84% opacity with a 6 px backdrop blur.
- **Segmented control:** track `s2`, radius 999, padding 4, items 36 tall inside a 44 track. The selected item is `surface` with a small shadow and `aria-pressed`.
- **Row (More sheets):** 60 tall, 40 x 40 icon tile radius 12 (category colors where they apply, else `s2`), title 16/600, subtitle 13 `muted`, chevron 18, 1 px divider.
- **"When" row:** 4 equal pills, 48 tall, radius 24, 1.5 px `line` border on `bg`. Selected: `text` fill, `bg` text. Options: Now (default), 5 min, 15 min, 30 min (existing keys `wh.when.*`; DV uses the same four).
- **Interval chips (DV check interval):** the existing choices 30 min, 60 min, 2 h, 3 h, 4 h as a "When"-style row (48 tall, radius 24). **None is preselected** (R3.4: no default). A chosen chip fills `text`. This keeps the existing `INTERVAL_CHOICES_MIN` and needs no typing (steering: logging never requires typing).

### SK-7 Alerts and severity marks

- Every alert shows a shape plus a word: urgent = filled square 10 px; due = triangle 12 x 10; note = filled circle 10 px. Word 12/800 uppercase in English; Bangla no case and no tracking.
- Card: radius 20, padding 14 x 16. Urgent: `urgent-tint` (on DV-S9: `surface` with a 2 px `urgent` border). Due: `due-tint` (WH: plus a 1.5 px dashed `due` border). Note: `surface` with `line` border, or `c-check-bg` for the R4.4 closing prompt.
- Order: urgent, then due, above main content; notes below.
- Never "safe", "normal", "nothing to worry about".

### SK-8 Top bar

- Height 60 plus `safe-area-inset-top`; 52 at 360 x 640. Scrolls away.
- Left: wordmark (DV: a 24 px ring mark, two arcs, `#2B7350` at 20% and 100%, then "Dengue Vigil" Baloo 2 19/800 or "ডেঙ্গু ভিজিল" Baloo Da 2. WH: a 22 x 26 ghost, then "Witching Hour" Fredoka 20/600).
- Right: DV language switch (segmented বাংলা / EN); WH baby chip "Baby · {age}".
- Sub-screens: a Back chip replaces the wordmark, labeled with where it goes ("Today", "Back", "More").
- On the DV scene and the WH dial, the top bar floats over the illustration (`position:absolute`), with glass chips.

### SK-9 Breather screen (new)

A short full-screen moment after a completed action, before returning. Used by DV-S7c (check saved). Layout and motion in DV-S7c and T3. Rules: the character first, then words, then up to three badges; one primary button "Back to Today"; the dock stays; it never appears after any "Yes" or "Not sure" answer.

### SK-10 Character loader (new, M11)

While the app shell loads offline or a save takes more than 300 ms: a 72 x 72 rounded square (radius 22, `surface`) in the center, showing only the character's two eyes (DV: Bati's eyes; WH: the ghost's eyes). The pupils look left for 600 ms, then right for 600 ms, repeating. Under reduced motion: still eyes, and the text "Loading" under them.

## 5. Characters and scenes (geometry)

Draw everything as inline SVG. Coordinates are in each symbol's own viewBox; placement is in CSS px on a 390 x 844 screen unless stated.

### 5.1 The DV room scene ("Kantha and lantern")

**Size:** 390 x 380, top 0 (360 x 640: scaled to 360 x 270, `preserveAspectRatio="none"`). ViewBox `0 0 390 380`.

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

### 5.2 The watch ring

- Box 240 x 240 at left 75, top 104 (360 x 640: 190 x 190 at left 85, top 76). Center (195, 224).
- **Glow:** circle r118, radial gradient `#FFD27A` 75% at the center, `#FFC768` 22% at 45%, 0% at the edge.
- **Track:** circle r100, stroke `stitch`, 3 px (3.5 at 360), dash 8 gap 7.
- **Arc:** circle r100, stroke 13 (15 at 360), round cap, starting at 12 o'clock and running clockwise. Day gradient diagonal `#F5B342` to `#2B7350` (55%) to `#2F8F8A`; night `#FFD27A` to `#7CCB9F` to `#6FC2C6`.
- **What the arc measures:** the share of the caregiver's check interval that has passed since the last completed warning-sign check: `arc = min(1, minutesSinceLastCheck / intervalMinutes)`. If no check has been done since the watch opened, measure from the watch start.
  - Worked example: interval 60 min, last check 8:42 pm, now 9:24 pm. 42 / 60 = 0.70, so the arc covers 70%. The card says "Next warning-sign check in 18 min".
  - When the arc reaches 1 (check due), it stays full. The next-check card switches to the due state (DV-S5). The arc's colors do not change.
- **Spark:** a 24 px dot riding the arc tip: circle r5 `#F5B342` plus a halo r10 `#FFD27A` at 50%. Position: `x = 195 + 100 sin(2π arc)`, `y = 224 − 100 cos(2π arc)`. Example: arc 0.70 gives (100, 255). Day theme only.
- **Before the watch opens (DV-S3):** track only, no arc, no glow, no spark.
- **Watch open but no interval chosen** (also older records and any demo without one): track and glow, no arc, no spark. The next-check card reads "Choose how often to check" with the five interval chips inside it (none selected). The primary "Check warning signs now" still shows.
- **The arc never shows 24 h or 48 h** and never completes the watch.

### 5.3 Bati, the lantern

ViewBox `0 0 112 150`. Size 104 x 139 at left 143, top 158 (centered in the ring); 72 x 96 at 360 x 640; 34 x 46 in the next-check card; 108 x 145 on the breather.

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
| **Oil gauge** | window rect x31 y121 w50 h9 r4.5; oil rect x33 y123 h5 r2.5, **width = 46 x max(0.15, 1 − elapsedHours / 96)** | window `#173F2E`, oil `#F5B342` |

- The oil gauge is the R14.3 elapsed-time motif. It drains linearly and never changes color. Worked examples: 0 h gives 46; 31.2 h gives 31.1; 48 h gives 23; 82 h or more gives 6.9 (the floor, so the lantern never looks empty or finished). Before the watch opens it is full (46).
- **States:**
  - Lit (watch open): flame plus face as above.
  - Dozing (DV-S3, before the watch): no flame; a 6 px vertical wick stroke `#B5AE97` at (56,70)-(56,76); closed eyes as two arcs (40,94)-(49,94) and (63,94)-(72,94) dipping 2; a flat mouth (52,103)-(60,103); "z" marks at (76,40) 16 px and (86,28) 12 px in `#8F8872`.
  - Holding the clinic card (DV-S5 due state, DV-S7 peek, DV-S7c): add a clipboard rotated 12 degrees at (70,86): card 34 x 44 r5 `#FFFDF6` with a 2 px `#B5AE97` border, clip 12 x 8 `#2B7350` at the top, three dashed lines `#2B7350`.
- **Accessibility:** decorative (`aria-hidden`), because the number and text carry the meaning.

### 5.4 The stitched timeline (DV)

- Height 44. A dashed track (2.5 px, `stitch`) at y7 across the width.
- **Scale:** the timeline spans **S = max(60, elapsedHours + 12)** hours. Every x position is `hours / S` of the width.
- **Fill:** `thread`, 7 px tall, radius 4, from 0 to the elapsed time.
- **Markers at 24 h and 48 h:** a cross-stitch "✕" glyph (Baloo 2 15/800, `text`), centered on the track. Labels under them: "24 h", "48 h" (bn "২৪ ঘণ্টা", "৪৮ ঘণ্টা"), 12/600 `muted`. Left label "Fever came down" ("জ্বর কমেছে").
- **Now dot:** 16 px circle, `surface` fill, 3.5 px `thread` ring, at the elapsed position.
- Under it, the required label (R3.4, Q-001): "24 h and 48 h: typical window (CDC), not a safe-after time." (bn draft: "২৪ ও ৪৮ ঘণ্টা: সাধারণ সময়সীমা (CDC), এর পরেও ঝুঁকি থাকতে পারে।"). The source name comes from the registry entry for Q-001 (S-003, CDC).
- Worked examples: elapsed 31.2 h gives S = 60; 24 h at 40%, 48 h at 80%, now at 52%. Elapsed 52.3 h gives S = 64.3; 24 h at 37.3%, 48 h at 74.6%, now at 81.3%. The line never fills completely, so it never reads as "done".
- **R3.8:** if Q-001 is not verified at build time, hide both markers, their labels and the label line, and show Q-004 instead.

### 5.5 WH ghost

ViewBox `0 0 150 180`. Size 148 x 178 centered at x195, top 186 (360 x 640: 100 x 120, top 136).

- **Body path:** a rounded dome from (75,8) down to y150 with a five-scallop hem, plus arms (stroke 10) curving out at y112. Fill `#F1E3D0`.
- **Presence (R2.2, existing formula):** `presence = 0.15 + 0.85 x smooth(min(elapsed / 6 h, 1))` with `smooth(x) = x²(3 − 2x)`. Worked examples: 0 min gives 0.15; 2 h 10 m gives 0.40; 3 h gives 0.575; 6 h or more gives 1.00.
- **What presence changes:** only the body **fill** opacity. These stay at full strength so the ghost always reads:
  - outline (same path, stroke 3, `#F1E3D0` at 70%);
  - eyes (sclera ellipses 7 x 9 `#F3E7D9` with pupils 5 x 7 `#14100D` at (57,71) and (93,71));
  - cheeks (`#F2A08A` at 75%);
  - smile (stroke 3.5 `#F3E7D9`).
- **Candle**, always full strength: holder rect x122 y118 w14 h22 r3 `#F6E7B8`, flame teardrop at (129,104) `#F2A65A`, halo r22 `#FFC768` at 16%.
- Behind the ghost: a glow circle r118 at the dial center, `#F2A65A` from 30% to 0%.

### 5.6 WH night dial

ViewBox `0 0 390 520`, placed at top 0, 390 x 520 (360 x 640: 300 x 400 at left 30, top −22). Center (195,270), radius 150.

- **Track:** circle r150, stroke 22, `#3A2F27`; plus a dotted inner line r150, stroke 1.5, `#4A3D33`, dash 3 gap 9.
- **Time mapping:** 8 pm sits at 9 o'clock. The dial runs clockwise to 8 am at 6 o'clock: **22.5 degrees per hour**, 270 degrees in all. The quarter from 6 o'clock to 9 o'clock is daytime and stays an empty track. Angle from 12 o'clock, clockwise: `θ = (270 + 22.5 x hoursSince20:00) mod 360`. Point: `x = 195 + r sin θ`, `y = 270 − r cos θ`.
  - Worked examples: 8 pm gives 270° (left); midnight gives 0° (top); 2:31 am gives 56.6°, point (320.4, 187.6) on r150; 4 am gives 90° (right); 4:41 am gives 105.4°; 8 am gives 180° (bottom).
- **Labels:** "8p", "12a", "4a", "8a" at r178 to r184, Fredoka 12/500, `muted`.
- **Events tonight (20:00 to now):**
  - Feed: dot r9 `#F8C48C`.
  - Diaper: dot r7 `#9FD6CC`.
  - Sleep: arc on the track from start to end, stroke 22, round caps, `#C6B6F2` at 90%.
  - A running feed: arc from its start to now in `#F8C48C` at full strength. While a feed runs, the other events dim to 55 to 60%.
  - Events before 20:00 or after 08:00 are not drawn.
- **Now-hand:** from the center to r118 at the current angle, stroke 3 `#F2A65A` at 90%, ending in a dot r7. It moves once a minute (T: 300 ms ease).
- **Hanging mobile above the dial:** three strings from y0 (x120 to y54, x195 to y34, x270 to y62, stroke 1.2 `#6F5D50`): a star 26 px `#F6E7B8` at 90%, a crescent r10 `#F6E7B8` at 85%, a star 22 px `#F2A65A` at 85%.
- **Legend** under the number: three dots (9 px) with the words feeds, diapers, sleep, 13 `muted`. It is required, because color is not the only cue.

## 6. Screens

Each screen lists its layout top to bottom. "Bottom 40%" means y ≥ 384 on a 360 x 640 viewport. PNG names are in `final/`.

### Dengue Vigil

**DV-S1 Home page `/` (mobile)** · `dv-landing.png` · P0

1. **Hero scene**, 390 x 540 at top 0: a large version of section 5.1 (window x40 y70 w310 h300, curtains to the full height, sill y368) with lit Bati 120 x 160 at left 135, top 228. The glow is centered on Bati. The oil gauge shows full.
2. Floating top bar: wordmark, language switch.
3. **Hero text** at top 420, sides 20, gap 10:
   - "Keep watch at home, day and night." (38/800);
   - Bangla line Baloo Da 2 21/700 `accent-text`: "বাড়িতে ডেঙ্গু রোগীর পাশে, দিনে ও রাতে।" (draft);
   - `app.ctx`-style lead 16/500: "A record of what you see and do, with cited public-health guidance. Works offline. No account."
4. Primary "Open the watch" (60 tall, 17/700) → `/watch/`. Secondary "Try the demo: Day 4, the fever breaks" → `/demo/`.
5. Eyebrow "What it does", then three category tiles (radius 22, padding 14 x 16) with icon, title and one line:
   - butter: "Counts the hours after the fever comes down" / "The time when warning signs usually appear, with the CDC and WHO words beside it."
   - sky: "Asks the warning-sign questions" / "Any Yes or Not sure sends you to Go to hospital now."
   - mint: "Makes a clinic card" / "Every fact with its time, in English and Bangla, to show at the hospital."
6. Eyebrow "What it does not do", then `app.doesNot`.
7. "If in doubt, go to hospital now." with the small red hospital icon.
8. Chips: Works offline · Install (only after `beforeinstallprompt`; iOS shows "Share, then Add to Home Screen") · Sources → `/sources/`.
9. Footer: "Not medical advice and not a medical device. Kiroween 2026, built with Kiro." Links: Sources, About, GitHub, Witching Hour.
10. **Sticky bar:** the dock geometry with the pill replaced by "Open the watch" (16/800, `text` on `dock`), plus the urgent pill.

**DV-S2 Home page desktop (≥ 1024)** · `dv-landing-desk.png` · P1

- Full-bleed wall gradient. The window (x660 y110 w520 h460) with curtains on the right half; Bati 176 x 236 at (832,340); the glow behind it.
- Left column at x72, width 500: wordmark row at y40; H1 64/800 at y170; Bangla line 28/700; lead 19; buttons Open the watch (primary), Try the demo (secondary on `surface`), Go to hospital now (filled urgent, 60 tall); does-not line in small.
- 600 to 1023 px: the mobile page centered at max width 560.

**DV-S3 Today, before the fever comes down** · `dv-today-before.png` · P0

1. Scene (5.1, day or night), the ring track only, Bati dozing with a full gauge.
2. Floating top bar and patient chip "{name} · Illness day {n}" with a chevron (opens the patient picker).
3. **Scene sheet** at top 352, radius 30, padding 22 16, gap 12, with the gold stitch line on its top edge:
   - Eyebrow "Days of illness" (`dv.home.timeline`).
   - **Day strip:** 6 dots of 36 px, evenly spaced, number Baloo 2 15/800 and a word under it 12/700 `muted`. Past days: `accent-tint` fill, `accent-text` number, "done". Today: `surface` fill, 2.5 px dashed `thread` ring, "today". Later days: transparent with a 2 px `line` ring, "next". This is R2's timeline (M17).
   - `dv.watch.notStarted` 15.5/600.
   - Primary "The fever has come down" (`dv.break.manual`), thermometer icon → DV-S3b.
   - Two tiles: Temperature (value, then time on its own line) and "Since last urine".
   - "If in doubt, go to hospital now." line.
4. Dock (Today active), urgent pill.

**DV-S3b Start the watch** · `dv-watch-open.png` · P1 (R3.2, R3.3, R3.4)

- A sheet over the scene (top 96), with Bati lit behind the scrim.
- Header: butter icon tile with thermometer; H2 `dv.break.confirm` "Start the 48-hour watch?"; small "The fever has come down · now, {time}".
- **Q-005 verbatim** in a quote block (3 px gold dashed left rule, 15/600), then the source link "WHO: Dengue and severe dengue, Q&A".
- **Q-002 verbatim** in a quote block, then the source link "CDC: Clinical signs and symptoms".
- Eyebrow "Check every · your choice" (`dv.check.interval`, `dv.check.fromLabel`), then the interval chips (SK-6), none selected.
- Primary "Start the watch", **always enabled**: logging the Fever_Break is never blocked (R3.2). If no chip was chosen, the watch opens in the no-interval state (5.2).
- On confirm: log the Fever_Break and the interval, close the sheet (reverse T5), play T7's arrival of the arc (the ring arc grows from 0 over 600 ms) and show the note "Do the first warning-sign check now." (`dv.watch.firstCheck`) in the next-check card.

**DV-S4 Today, watch open (signature)** · `dv-today.png` · P0

1. Scene, ring with arc, lit Bati with the oil gauge, spark at the arc tip.
2. Floating top bar and patient chip "{name} · Illness day {n}".
3. Urgent and due alerts (SK-7) at the top of the scene sheet, if any.
4. **Scene sheet** (top 352):
   - **Elapsed row:** "31h 12m" (number 50/800, units 24) on the left; on the right "since the fever came / down, {weekday} {time}" (13.5 `muted`, right-aligned). The number counts past 48 h and never resets, except when the Fever_Break is voided (R3.7).
   - **Stitched timeline** (5.4) with the required label.
   - "If in doubt, go to hospital now." 13.5/700 with the 16 px red hospital icon (R3.4).
   - **Next-check card:** `c-check-bg`, radius 22, an inner dashed border, a 34 x 46 Bati, then "Next warning-sign check in {n} min" 15/700 and "Last check {time} · every {interval} min, your choice" 12.5 `muted`. The last-check time meets R4.3.
   - Primary "Check warning signs now" (shield icon) → DV-S7 with T1.
   - Two tiles: "Since last urine" (sky) and "Next dose allowed" (mint; hidden when there is no medicine plan).
5. Dock (Today active), urgent pill.
- **Accessibility:** a visually hidden summary before the scene: "{h} hours {m} minutes since the fever came down. Next warning-sign check in {n} minutes."

**DV-S4s Today at 360 x 640** · `dv-today-s.png`, `dv-today-s-guide.png` · P0

- Scene 270 tall; ring 190 at (85,76); Bati 72 x 96 at (144,116); sheet at top 246, padding 20 14, gap 9; number 40, units 20; the next-check card shortened to "Next check in {n} min" and "Last check {time} · every {n} min"; the Bati in the card 26 x 36.
- The tiles move below the fold. The "If in doubt" line moves under the primary button.
- **The primary button's top edge must be at y ≥ 384 and fully visible above the dock without scrolling** (in the PNG it sits at about y 474 to 530).

**DV-S5 Today in Bangla, check due** · `dv-today-bn.png` · P0

- DV-S4 with `lang="bn"` and Bangla digits, and the existing draft mark "বাংলা খসড়া, পর্যালোচনা চলছে" as a chip beside the patient chip (Noto 11/700, `due-text` on `due-tint`, 1 px dashed `due` border, radius 999).
- **Due state:** the arc is full; Bati holds the clinic card; the next-check card reads `dv.check.prompt` "বিপদ-লক্ষণ দেখার সময় হয়েছে।" with "শেষ দেখা {time} · আপনার ঠিক করা প্রতি {n} মিনিটে"; the button reads "এখন বিপদ-লক্ষণ দেখুন". In English the due text is `dv.check.prompt` "Time to check for warning signs." with the due triangle before it.
- Bangla strings from `bn.ts` are used verbatim. New Bangla is draft (section 10).

**DV-S6 Today, night, past 48 hours** · `dv-today-night.png` · P0

- Night tokens and the night scene (moon, stars, dim curtains), the night arc gradient, no spark, no shadows.
- At 52h 20m the timeline uses S = 64.3 (5.4): the 48 h marker sits at 74.6%, just left of the now dot at 81.3%. The "If in doubt" line is replaced by `dv.watch.keep` "Keep watching until a clinician confirms recovery." 13.5/600 (R3.5). **Nothing changes color at 24 h or 48 h.**

**DV-S7 Check for warning signs** · `dv-check.png` · P1 (R4)

1. Top bar: Back chip "Today"; language switch.
2. H1 `sign.checkTitle` 30/800 (right padding 92 for Bati); small "Answer what you see now · {name} · {answered} of {total}".
3. **Stitch progress:** one 6 px segment per item, gap 5, radius 3. Answered: `thread`. Unanswered: `line`.
4. Quote block with Q-004 (`sign.watch`) verbatim, 14/600, and the source link (the current screen's quote).
5. **One card per item**, in the order and text of the registry (`warning-signs.json`), including lower-case first letters. Card: `surface`, radius 22, padding 12, 1 px `line`, `shadow`.
   - Head row: a 30 px number circle (2 px dashed `line-strong`, number 13/800 `muted`). Then the item text 17.5/700, and under it the Bangla text (Noto 14/600 `muted`) from `bn.ts`. That meets R4.6 and R13.
   - Answer row: three equal buttons "Yes", "No", "Not sure", 56 tall, radius 18, gap 6, 1.5 px `line` border on `bg`, 16/700.
   - **No:** fills `text` with `bg` text and a tick icon; the number circle turns solid `thread` with a tick.
   - **Yes or Not sure:** records the answer and opens DV-S9 at once (R4.2) with T4. No breather.
   - Tapping a chosen answer again clears it.
   - **Data:** keep the existing `sign_check` fields `answers` (ids answered Yes) and `unsure` (ids answered Not sure) with their current meaning, and add `no` (ids answered No) and `complete` (true only when every item has an answer). A Yes or Not sure saves the check at once with `complete: false` and whatever was answered so far, then opens DV-S9. **Only a complete check resets the ring arc and updates "Last check" on Today (R4.3).** Interrupted checks still appear in the Log and on the clinic card with their answers and times.
6. Bati peeks at the top right (84 x 112 at right 12, top 62) holding the clinic card.
7. Dock (Check active).

**DV-S7b Check, end of the list** · `dv-check-end.png` · P1

- After the last item ("Something else worries me", `sign.other`):
  - the R4.4 closing prompt in a `c-check-bg` alert: "If any warning sign appears, seek care now." 15/600;
  - then, small, Q-003 verbatim with a WHO link and Q-008 verbatim with a CDC link.
- Primary "Save check" (`dv.sign.save`), enabled only when every item has an answer. Unanswered items get a 2 px `due` ring and the toast "Answer every item first" (new copy).
- Save records the check with time, answers and caregiver (R4.3), then plays T3 into DV-S7c.

**DV-S7c Check saved (breather)** · `dv-check-saved.png` · P1

- Background: vertical gradient from `#F6E6CF` to `bg` at 60% (night: `#1B1A16` to `bg`).
- A 200 px glow circle with a dashed stitch ring r82 at (95,120), size 200. Bati holding the card, 108 x 145, at (141,144).
- Three 52 px badges (`surface`, a soft shadow) with 24 px icons:
  - tick in `c-check` at (62,150);
  - card in `c-urine` at (276,136);
  - clock in `accent` at (290,250).
- At top 340, centered, gap 14:
  - H1 "Check saved, {time}" 30/800;
  - "Added to the clinic card. Next check at {time}." 16;
  - a card with the gold stitch border: "If any warning sign appears, seek care now." 17/800, then "WHO and CDC" links (R4.4 again, so the closing prompt is the last thing seen).
- Primary "Back to Today" at bottom 100 → DV-S4 (reverse T1). Dock (Check active).
- **Words never used here:** well, fine, safe, normal, all clear.

**DV-S8 Log** · `dv-log.png` · P1

1. Top bar: "Log" (Baloo 2 26/800) and a patient chip.
2. A 2 x 2 grid of category tiles, min height 92: Temperature (last value and time), Passed urine (`dv.log.urine`), Vomited (`dv.log.vomit`; "6 h: {n}" and "1 h: {n}", plus a 34 tall "With blood" chip at the tile's bottom right that logs the vomit with the blood flag, `dv.vomit.withBlood`, and raises the existing urgent alert), Medicine (next allowed time).
   - When R8 drinks logging exists, it is a fifth full-width tile under the grid (count in the last 24 h, "caregiver tally"). It is not built today; UI v2 does not add it.
   - Temperature opens DV-S8b with T5.
   - Urine and vomit log in one tap and play T6.
   - Medicine opens DV-S11.
3. Eyebrow "Today", then a **stitched vertical list** (M18):
   - a 2.5 px dashed `stitch` rail at x11 inside a 30 px left padding;
   - rows 58 tall, each with an 18 px dot in its category color (4 px `bg` halo), title 16/700, subtitle "by {who}" 13 `muted`, and the time 14/700 `muted` on the right.
4. Undo toast (SK-5) after each log.
5. Dock (Log active).
6. Before the watch starts, a secondary "The fever has come down" sits under the grid.

**DV-S8b Temperature sheet** · `dv-temp.png` · P2 (R3.1)

- Sheet header: apricot icon tile, "Temperature", "One tap per digit group", and the °C / °F switch.
- **Wheel:** 168 tall, radius 22, `bg`, with a 54 tall `s2` selection band.
  - Whole-degree column (36 to 42 °C, or 96 to 108 °F), a ".", a tenths column (0 to 9), then the unit.
  - The selected value is 44/800; the rows above and below are 22/700 `muted` at 55%.
- "When" row (SK-6).
- Primary "Save {value}". It is one tap per digit group with no free text. The temperature screen never says the fever has broken (R3.2).

**DV-S9 Go to hospital now** · `dv-go.png` · P1 (R9)

- A full-screen layer over the tool, and the page `/hospital/` (P1).
- Red header: `urgent`, 250 tall, bottom radius 34. In it:
  - the top bar (Back chip in outline, language switch);
  - a 56 hospital icon;
  - H1 "Go to hospital now" 34/800 with "এখনই হাসপাতালে যান" Baloo Da 2 19/700 under it (R9.6);
  - `dv.go.bring` 16/700.
- **Reasons card** overlapping the header: `surface`, 2 px `urgent` border, radius 20, the urgent mark and "Reasons recorded" (`dv.go.reasons`). One line per open alert and per Yes or Not sure in the latest check, with its time. Then the matching quote, e.g. Q-003, with its source.
  - **With no reasons (R9.4):** "Go to hospital now if you are worried" with Q-003 and Q-008.
- **Call rows** (64 tall, radius 22, `surface`), only for numbers verified on an official source (R9.2):
  - "Call 999" / "Emergency (999)";
  - "Call 16263" / "Health helpline (DGHS), advice only".
  - Otherwise show only `help.fallback` "Call your local emergency number" (R9.3).
- Row "Open clinic card" (butter tile) / "As of {time} · English and Bangla" → DV-S10.
- No hospital names, distances or travel times (R9.5). Opens within 1 second offline (R9.4).
- **Night theme:** the header is `urgent-tint` (`#3A1A16`) instead of a bright red block (R14.2), with the title, icon and Back chip in `urgent-text`; the reasons card keeps its 2 px `urgent` border.
- The dock stays; the urgent pill gets an extra ring (3 px `bg` gap, then a 2 px `urgent` ring) to show it is the current place.

**DV-S10 Clinic card** · `dv-card.png` · P1 (R10)

- Top bar: Back chip; a share icon button (48, `surface`, bordered).
- Title row: H1 "Clinic card" with "ক্লিনিক কার্ড" (Baloo Da 2 `muted`) under it; on the right, small "As of" and the time 15/700.
- **Card:** `surface`, radius 24, gold stitch inner border. Rows separated by a 1 px dashed `line`. Each row has:
  - the key 13.5/600 `muted`, with its Bangla label under it (Noto 12.5);
  - the value 15/700, right-aligned.
- Rows in this order (R10.1): Patient · Fever started and Illness day · Fever came down · Temperatures (each value with its time) · Last urine and longest gap in 24 h · Vomits 24 h, 6 h and blood · Warning signs reported with times · Medicines with times and any overrides, then plan as entered · Drinks (P1) and Lab results (P2) if any · Alerts with quote and source (R10.5).
- "Bangla: translation pending review" chip while any Bangla label is draft (R10.4).
- Bottom buttons, side by side above the dock: "Copy text" (secondary, card icon) and "Print".
- No interpretation, diagnosis or risk words (R10.3).

**DV-S11 Medicines** · `dv-meds.png` · P2

- Back chip "More"; patient chip. H1 "Medicines"; a small Bati 52 x 70 at the top right.
- **Plan tile** (mint): "From your prescription or label", the name 24/800, then "{gap} minutes between doses · most in 24 hours: {max}".
- **When blocked:** a due alert "Too soon" with `dv.med.blocked`, then two small cards: "Next allowed time" (24/800) and "Last dose logged by" (`dv.med.lastBy`; "{who}, {time}" 20/800).
- Secondary "Log it anyway" (`dv.med.override`). It asks `dv.med.reason` in a sheet; the override shows on the clinic card. Note line "Logging anyway asks why, and the clinic card shows it."
- When not blocked: primary `dv.med.log` "Log a dose now".

**DV-S12 More sheet** · `dv-more.png` · P1

Rows: Medicines (mint) · Clinic card (butter) · Patients and family (sky) · Handoff summary · Move to another phone (Transfer) · Settings (language, Day / Night / Auto, digits, check interval) · About and sources. The demo is on the home page, not here. Dock: More active.

### Witching Hour

**WH-S1 Home page `/` (mobile)** · `wh-landing.png` · P0

1. The dial (5.6) at 390 x 560 with sample events.
2. The ghost at presence 0.85.
3. Floating wordmark.
4. Text at top 480, sides 20:
   - H1 `app.tagline` "A quiet night log for new parents." 40/600;
   - lead 17 `muted` "Log a feed, diaper or sleep in one or two taps. Your log stays on this phone.";
   - primary "Open tonight" → `/tonight/`;
   - outlined "Demo night for judges" (`wh.demo.link`) → `/demo/`.
5. Eyebrow "What it does": three category tiles with `firstrun.does.2`, `.3` and `.4`.
6. Eyebrow "What it does not do": `app.doesNot`.
7. Sticky bar: an "Open tonight" pill plus the Get help pill.

**WH-S2 Home page desktop** · `wh-landing-desk.png` · P1

- Background: a radial glow at 72% 50%.
- The dial at 540 x 720 on the right (x700, y40), with the ghost 204 x 245 at (868,290).
- Left column at x72, width 540:
  - H1 64/600;
  - lead 19 `muted`;
  - buttons Open tonight, Demo night, and Get help now (outlined urgent);
  - small does-not line.

**WH-S3 Tonight (signature)** · `wh-tonight.png` · P1

1. Dial with tonight's events and the now-hand; mobile above; the ghost with presence for the time since the last feed (R2.2).
2. Floating wordmark and baby chip.
3. **Number block** at top 468, centered: eyebrow `wh.home.since_feed` "Since the last feed", then "2h 10m" 52/600 (units 24), then the legend.
4. **One-tap grid** at bottom 96: 3 x 2 tiles, 74 tall, radius 22, gap 8, each with a 24 icon over a 14/500 label and a dashed inner border:
   - Feed left, Feed right, Bottle (feed colors);
   - Wet diaper, Dirty diaper (diaper colors);
   - Sleep starts (sleep colors).
   - Feed left and right start a feed (T8). Bottle opens WH-S9. The others log in one tap with the toast.
   - While a sleep is running, the "Sleep starts" tile reads "Woke" (`wh.type.sleep_end`) and ends it; the sleep arc on the dial grows live until then.
5. Dock (Tonight active), Get help pill.
- Less common logs (crying, calm again, woke, temperature) are in More.

**WH-S3s Tonight at 360 x 640** · `wh-tonight-s.png`, `wh-tonight-s-guide.png` · P1

- Dial at 300 x 400 (left 30, top −22); ghost 100 x 120 at top 136; number at top 338 (40, eyebrow 11); no legend.
- Tiles at bottom 82, 62 tall, 13 px labels.
- The wordmark gets a dark pill behind it (`#14100D` at 90%, radius 999, padding 4 12 4 6), so the mobile never crosses the text.
- **Every tile's top must be at y ≥ 384** (the existing e2e stays green; tiles start at about y 426).

**WH-S4 While a feed runs** · `wh-feeding.png` · P1

- The dial dims past events to 55 to 60% and draws the running feed arc. The ghost drops to the floor presence 0.15, because a feed is happening.
- Eyebrow "Feeding now · {side}" in the feed color; the running time "12m 40s" 52/600; "Started {time}" 14 `muted`.
- Buttons at bottom 156, in a 2 : 1 grid:
  - "Feed done" (`wh.type.feed_end`): 64 tall, `c-feed` fill, `bg` text, 17/600, tick icon;
  - "Switch": `c-feed-bg` fill, `c-feed` text.
- The toast "Feed left started, 2:31 am" with Undo.

**WH-S5 Night log** · `wh-night.png` · P2

- Header: "Tonight" (26/600) and a "Hand over" chip (→ handoff).
- Three summary tiles (78 tall): feeds count, diapers count, time asleep (24/600 numbers).
- A stitched vertical list like DV-S8. Rows: title 16/700, subtitle with the amount and "by {who}" 13 `muted`, time 14/700. Dot colors by category.
- "From your own log" counts only; no targets or norms (`wh.week.note`).

**WH-S6 Medicine, too soon** · `wh-medicine.png` · P2

- Header "Medicine", a "Plan" chip, and a small ghost (44 x 54) beside it.
- Plan card:
  - eyebrow `wh.plan.fromLabel` in medicine color;
  - name 24/600;
  - "Shortest gap {n} min · most doses in 24 hours: {n}";
  - `wh.plan.check`.
- Due alert, dashed border: "Too soon" and `wh.dose.blocked` filled in.
- Outlined "Do not log it" (`wh.dose.cancel`) first; a text button "Log it anyway" (`wh.dose.override`) in `due-text` second. It asks `wh.dose.reason`.

**WH-S7 Get help now** · `wh-help.png` · P2 (R5)

- Back chip. A 56 circle with a 2.5 px urgent ring and the help icon; H1 `help.title` "Get help now if your baby:" 30/600.
- `wh.lead.nhs` "A health service (NHS) says:" small, then one block per verified quote, verbatim (currently Q-011 and Q-012).
  - Each block: `surface`, radius 22, 3 px `urgent` left border, the quote 16/1.4, and the source link.
- `help.notfull` 600 weight.
- Outlined button `help.fallback`-short "Call your local emergency number" (no digits, R5.4; no UK-only numbers, R5.3).
- The Get help pill is in its current-place state (`urgent-tint` fill).

**WH-S8 More sheet** · `wh-more.png` · P1

Rows: Changing of the guard (feed colors) · Crying (sleep colors): a sheet with one-tap "Crying" and "Calm again", the 7 days and the coping card · Temperature (temperature colors) · Send to the other phone (Transfer) · Settings (birth date, language) · About · Demo night for judges. Note and any other existing log types stay where they are today.

**WH-S9 Bottle sheet** · `wh-bottle.png` · P2

- Header: feed icon tile, "Bottle", "Amount is optional", ml / oz switch.
- Stepper: "−" and "+" buttons, 64 x 64, `s2`, 28 px glyphs, with the amount between them (46/600, unit 22) and "Amount you measured" under it.
- `wh.when.label` and the "When" row.
- Primary "Log bottle, {amount}" (or "Log bottle" with no amount).

## 7. Motion

### 7.1 Engine and rules

- Use the **View Transitions API** for screen-to-screen changes in the same document (`document.startViewTransition`), with named elements (`view-transition-name`) for the shared pieces listed below (https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API). Where it is unsupported, run the same keyframes with the Web Animations API. If neither is available, swap instantly.
- **Easing tokens:**
  - `ease-push` = `cubic-bezier(0.2, 0.8, 0.2, 1)` (screen pushes, sheet rise, growing shapes);
  - `ease-pop` = `cubic-bezier(0.34, 1.56, 0.64, 1)` (character arrival, badges);
  - `ease-fade` = `cubic-bezier(0.4, 0, 0.2, 1)` (opacity);
  - `linear` (countdown ring only).
- **Reduced motion** (`prefers-reduced-motion: reduce`): every transition below is an instant swap. Every ambient loop stops. The ghost's presence and the oil gauge still update, because they carry information.
- The dock and urgent pill never move during a transition. Only the active item's highlight changes.
- Input stays live: a tap during a transition finishes it at once and handles the tap.
- Each filmstrip `motion/film-T{n}.png` shows the frames at the times in its row. Match them.

### 7.2 Transitions

Times are ms from the tap. "A" is the screen being left, "B" the screen arriving.

**T1 · Today to Check: horizontal push (M1)** · 320 ms · frames 0, 60, 120, 180, 240, 320
- B (everything except the dock) slides in from translateX 390 to 0 over 0 to 320, `ease-push`.
- A slides from 0 to −117 (30% parallax) and dims to brightness 0.92 over the same time.
- The dock's active highlight fades in on "Check" from 120 to 320.
- Reverse (Back, or Back to Today): B leaves to +390, A returns from −117.
- Also used for every dock destination change (DV and WH) and every Back chip.

**T2 · Answering "No" (M4, M14)** · 750 ms · frames 0, 75, 150, 250, 400, 550, 750
- 0 to 150: the No button fills from `bg` to `text`, its text from `text` to `bg`, the border to `text` (`ease-fade`).
- 150 to 350: the number circle fills with `thread`, and the dashed ring becomes solid.
- 150 to 400: the next stitch segment fills left to right (scaleX 0 to 1, origin left).
- 150 to 650: Bati's peek rotates 0 to −8 to 0 degrees (a nod, `ease-fade`).
- 450 to 750: the list scrolls up by one card height (152) so the next unanswered item sits where this one was (`ease-push`). Skip the scroll on the last item.

**T3 · Save check to breather (M2, M3)** · 2400 ms · frames 0, 150, 300, 600, 900, 1200, 1500, 1800, 2400
- 0 to 200: A fades out and lifts 20 px.
- 100 to 300: B's background fades in.
- 150 to 450: the glow and stitch ring grow from scale 0.6 to 1 and fade in.
- 200 to 560: Bati drops in from +24 px and fades in (`ease-pop`).
- From 600: the title words fade in and rise 6 px, one word every 120 ms, each over 200 ms.
- Title end + 100: the next-check line fades in over 250. Title end + 300: the closing-prompt card rises 10 px and fades in over 300.
- 900, 1500, 2100: the three badges pop from scale 0 to 1 over 300 (`ease-pop`), in the order tick, card, clock.
- 1700 to 1950: the "Back to Today" button fades in.
- The dock stays put throughout.

**T4 · Urgent pill grows into Go to hospital now** · 400 ms · frames 0, 60, 120, 180, 240, 300, 400
- 0 to 300: a red shape (`urgent`) grows from the urgent pill's rectangle (left 228, top 762, 150 x 68, radius 34) to the header's rectangle (0, 0, 390 x 250, radius 0 0 34 34), `ease-push`. Give it the shared `view-transition-name: go-now`.
- 150 to 300: A's content fades out under the red.
- 220 to 400: B's content fades in.
- Same transition from a Yes or Not sure answer: the shape starts from the tapped button's rectangle instead.

**T5 · Sheet rise (M5)** · 350 ms · frames 0, 70, 140, 210, 280, 350
- The scrim fades 0 to 1 (`ease-fade`) while the sheet rises from translateY(100%) to 0 (`ease-push`). The dock stays above both.
- Close: the reverse in 250 ms.
- Used by every sheet: temperature, interval, bottle, More, reasons.

**T6 · Logged: row in, undo toast drains (M15)** · existing undo window plus 400 · frames 0, 100, 200, 1200, 2700, 4200, 5200, 5400 (drawn with a 5 s window)
- 0 to 300: the tapped tile flashes (brightness 0.9 to 1).
- 0 to 250: the new row slides down 14 px into the list and fades in.
- 0 to 200: the toast rises 20 px and fades in.
- 200 to (200 + window): the countdown ring drains linearly.
- At the end: the toast fades out in 200 ms.
- Undo: the row collapses (height to 0 over 200 ms) and the toast reads "Undone" for 1.5 s.

**T7 · Home page to Today: the scene settles into its frame (M7)** · 900 ms · frames 0, 100, 200, 300, 450, 600, 750, 900
- 0 to 250: A's text fades out while B fades in.
- 0 to 600: B's room scales from 1.42 to 1 (origin top center) and Bati settles from +70 px and scale 1.15 to its place (`ease-push`). Give the window frame `view-transition-name: room`.
- 100 to 700: the scene sheet rises from +492 px to its place.
- 450 to 750: the ring and the spark fade in. The ring's arc grows from 0 to its value over 600 ms (also used after DV-S3b).
- 450 to 700: the dock rises 16 px and fades in, replacing the home page's sticky bar.
- 550 to 800: the floating top bar fades in.

**T8 · Feed started (WH)** · 700 ms · frames 0, 100, 200, 300, 400, 550, 700
- 0 to 200: the tile grid fades out and shrinks to 0.96.
- 0 to 150: the number block fades out.
- 0 to 400: the dial crossfades to the dimmed state with the new feed arc.
- 0 to 600: the ghost's presence eases from its value to 0.15.
- 150 to 400: "Feeding now" and the running time rise 14 px and fade in.
- 150 to 400: "Feed done" and "Switch" rise 24 px and fade in.
- 300 to 500: the toast rises in.
- "Feed done" reverses it: the buttons leave, the tiles return, and the presence starts climbing again from the formula.

**Other moments (no filmstrip):**
- **Today scroll collapse (M13):** as the scene sheet scrolls up, the scene translates at 0.5x the scroll speed. When the sheet's top passes y 120, a 56 tall compact bar fades in at the top: a 28 px ring with the arc, the elapsed number 20/800, and the next-check time. Tied to scroll position, not time.
- **Elapsed number:** on the first paint of Today, it counts up from 0 to the value over 800 ms (M8). After that, it updates each minute with a 300 ms vertical roll of the changed digits only.
- **Dock highlight:** it slides between items over 200 ms (`ease-push`).
- **Theme swap:** a 400 ms crossfade.
- **Check due:** when the arc reaches full, Bati raises the clinic card (rotate the clipboard from 0 to 12 degrees and rise 6 px over 400 ms, `ease-pop`), once.
- **Now-hand (WH):** it steps each minute over 300 ms.

### 7.3 Ambient loops (off under reduced motion; paused when the tab is hidden)

| Loop | Element | Motion | Cycle |
|---|---|---|---|
| Net sway | DV curtain drapes | skewX 0 to 0.6 degrees and back, origin top | 6 s, ease-in-out, alternate |
| Flame flicker | Bati flame | scaleY 1 to 1.06 and scaleX 1 to 0.97, origin flame base; inner flame opacity 1 to 0.85 | 1.6 s, alternate, with a 0.4 s offset between outer and inner |
| Glow breathe (night) | ring glow | opacity 1 to 0.96 and scale 1 to 1.02 | 5 s, alternate |
| Star twinkle (night) | two of the four scene stars | opacity 1 to 0.4 | 3.2 s and 4.1 s |
| Spark | the arc-tip spark | halo scale 1 to 1.25, opacity 0.5 to 0.25 | 2.4 s, alternate |
| Dozing z | DV-S3 z marks | each rises 8 px and fades out, then restarts; second z 1.5 s later | 3 s |
| Ghost float | WH ghost (body, face, candle together) | translateY 0 to −4 px | 4 s, ease-in-out, alternate |
| Mobile sway | WH mobile strings and their shapes | rotate −3 to 3 degrees around each string's top | 8 s, alternate; the three strings offset by 1.3 s |
| Candle flicker | WH candle flame | same as flame flicker | 1.4 s |

Ambient motion never changes size or color with time and never signals anything.

## 8. Routes, PWA and old links (both apps)

| App | Route | Shows |
|---|---|---|
| Dengue Vigil | `/` | DV-S1 (desktop DV-S2) |
| | `/watch/` | The tool (DV-S3 to DV-S12) |
| | `/demo/` | The tool on the existing demo scenario, in the memory store, marked as demo |
| | `/hospital/` | DV-S9 as a page (P1) |
| | `/sources/` | The verified quotes registry, read-only, both languages (P1) |
| Witching Hour | `/` | WH-S1 (desktop WH-S2) |
| | `/tonight/` | The tool (WH-S3 to WH-S9) |
| | `/demo/` | The demo night that `?demo=1` opens today |

**Old links keep working:**
- DV `/?lang=en` goes to `/watch/?lang=en`, and `/?lang=bn` to `/watch/?lang=bn`.
- WH `/?demo=1` goes to `/demo/`.
- Unknown paths go to that app's `/`.

**PWA:** `start_url` is the tool route, `scope` is `/`. When `/` loads in `display-mode: standalone`, it goes straight to the tool.

**Offline:** every route reloads offline. The service worker precaches each route's HTML and fonts. `/healthz` is unchanged.

**Kiro resolves:** both apps use `base: "./"` in `vite.config.ts`. Pick Vite multi-page (https://vite.dev/guide/build#multi-page-app) or `base: "/"`, teach the in-house PWA plugin the new routes, and log the choice in DECISIONS.

**After deploy, update the links in:** `README.md`, `docs/demo/LIVE-URLS.md`, `SHOT-LIST.md`, `RECORDING-CHECKLIST.md`, `docs/devpost/story.md`, `testing-instructions.md`. Judges reach a working tool in one tap from `/`.

## 9. Desktop tool view (≥ 1024 px)

- The 390 px app sits centered on the page background (DV wall gradient; WH radial glow), with no phone chrome.
- The existing context aside stays on the right.
- The dock and urgent pill are fixed to the bottom of the 390 column.

## 10. New copy

No em dashes. Existing keys keep their text. Bangla in this table is a **draft**: ship it with draft status and the draft mark until Koushik reviews it.

| Key (suggested) | English | Bangla (draft) |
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

**Words never used:** safe (except in the required "not a safe-after time"), normal (about the person), well, fine, all clear, recovered, likely, risk, score, diagnosis (except in "does not diagnose").

## 11. References (ideas only)

Reference apps come from Mobbin's Health & Fitness **Top rated** and **Most popular** lists (checked 2026-12-03), plus Koushik's own picks. Nothing is copied: no screen, icon, illustration, character or brand mark. Log each in `docs/design/references.md` as a link plus what was taken. Motion sources are in `MOTION-RESEARCH.md`.

| Element | Reference | What was taken |
|---|---|---|
| Character on home, scene above content | [Gentler Streak](https://mobbin.com/screens/3fcf1d49-aa90-450b-9d2d-c0cd7dba3244) · [BitePal](https://mobbin.com/screens/46a02ecf-d18a-4847-bb3c-6ba18e1b52bc) · [Headspace](https://mobbin.com/screens/05bd9bcf-f30a-46a2-9e8c-93df9e222707) | A friendly character in a small scene above the status |
| Ring as centerpiece | [How We Feel](https://mobbin.com/screens/7b94ab38-5683-458e-8c6e-06b41a65ca21) | One ring with the number nearby |
| Dashed timeline with checkpoints | [Headspace](https://mobbin.com/flows/e0bf829d-e8d3-4b9f-9c52-750203f1c7c7) "Your essentials" | Done, current and later states on a dashed line |
| Dock plus separate action | [Gentler Streak](https://mobbin.com/screens/89addee0-a199-4220-bf7c-5fc6b916e1da) · [Ahead](https://mobbin.com/flows/b8bb3805-8170-4dc2-bf5d-c406e82ddc2a) | A floating pill of tabs and the main action as its own shape |
| Pushes and breather screens | [stoic. check-in](https://mobbin.com/flows/ae285706-9698-44e8-8ad7-d8140b7059a5) · [BitePal](https://mobbin.com/flows/80476d01-be1c-4556-92ed-a98135fdada4) | A fixed chrome while steps push; the character then words; badges popping in turn |
| Sheets over a modal, enabled button | [Gentler Streak, adding a workout](https://mobbin.com/flows/30abfa6c-40b1-4333-80b0-85a4b26017f2) | Sheet geometry; disabled-to-enabled primary |
| Scene collapses into a header, count-up | [Headspace, starting a course](https://mobbin.com/flows/7d991d93-45b1-4ec9-bb5a-e89fd324d89a) | T7 settle; elapsed count-up |
| Character loader, row highlight | [Ahead onboarding](https://mobbin.com/flows/57e41d19-30db-4443-ab36-b19c8c20dfe4) | SK-10 eyes loader |
| Undo toast with a ring | [Amie](https://mobbin.com/screens/583eba8b-b47c-4e55-9645-0a03a560042f) · [Toggl Track](https://mobbin.com/screens/b5ffeb05-0af2-4644-b2d3-0f9c210bd8ee) | Countdown ring around the icon |
| Mascot empty state, streak dots | [Me+](https://mobbin.com/screens/59717fd3-8d48-4592-b977-8ae0f18cbe69) · [Gentler Streak](https://mobbin.com/screens/dff4e5c4-4459-4edc-9086-3e599e0fb12a) | Today as a dashed dot; a relaxed character when empty |
| Inline answer toggles | [Bevel](https://mobbin.com/screens/4398dbfe-241b-4880-b6ef-9eafaab69861) | Equal answers in one row |

Guidelines: WCAG 2.2 contrast (https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and non-text contrast (https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html); Bengali layout (https://www.w3.org/International/ilreq/bengali/); View Transitions (https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API); reduced motion (https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion); manifest (https://web.dev/articles/add-manifest).

## 12. Acceptance checks (each with evidence in the PR)

1. **Live e2e green** for both apps, including the new nav journeys (Settings, Handoff and Transfer through More).
2. **Visual parity.** For every P0 and P1 screen:
   - take a live screenshot at its PNG size;
   - save it side by side with the PNG as `docs/design/ui-v2/compare/{id}.png`;
   - the critic scores layout, type, color, spacing and character 1 to 5 each;
   - P0 needs at least 4 in all five; P1 needs at least 3.
3. **Motion parity.** For T1 to T5 (and T6 to T8 if built), an e2e test pauses the animations at each filmstrip time (`document.getAnimations()` and `currentTime`), screenshots, and saves `compare/film-T{n}.png` next to the strip. The critic checks that the order and positions match.
4. **360 x 640.** Nothing scrolls sideways; no dock label is truncated (English and Bangla); DV-S4's primary button top is at y ≥ 384 and visible above the dock; every WH tile top is at y ≥ 384.
5. **Urgent pill:** visible and one tap from every route, screen and sheet (an e2e loop). DV shows both languages (R9.6).
6. **Contrast:** every pair in section 3 passes in the data test. Axe shows 0 serious or critical issues on every screen, in day and night, English and Bangla.
7. **Touch targets:** primary at least 56 x 56; others at least 48 x 48; dock items at least 48 x 52.
8. **Bangla:** offline, ডেঙ্গু, হাসপাতালে, বিপদ-লক্ষণ, ক্ষুদ্র and প্রস্রাব render in Baloo Da 2 (headings) and Noto Sans Bengali (body) with no visible hasanta; the elapsed number's width does not change between ১১:১১ and ৮৮:৮৮. Show a screenshot.
9. **Unit and property tests** (worked examples above become test cases):
   - arc share: interval 60, 42 min since the check, gives 0.70; due gives 1.0;
   - oil gauge: 0 h gives 46; 31.2 h gives 31.1; 48 h gives 23; 200 h gives 6.9;
   - timeline: S = max(60, e + 12); 24 h and 48 h positions for e = 31.2 and e = 52.3;
   - dial angle: 20:00 gives 270; 00:00 gives 0; 02:31 gives 56.6; 08:00 gives 180;
   - ghost presence: 0 gives 0.15; 2 h 10 m gives 0.40 ± 0.01; 6 h gives 1.0;
   - **Property:** for any event history and any time, no rendered color token depends on whether elapsed time is above 24 h or 48 h, and the watch is shown open while an unvoided Fever_Break exists.
   - **Property:** the gauge width and ghost presence are continuous and monotone in elapsed time, within their bounds.
10. **Reduced motion:** with `prefers-reduced-motion: reduce`, `document.getAnimations()` is empty after each transition trigger, and the ambient loops are absent. Checked in e2e.
11. **Budgets:** JS stays within the existing gzip budget. Fonts are listed separately with their sizes.
12. **Copy:** no em dashes in the UI, README or Devpost (copy lint); no new clinical text outside the registry (citation check); new Bangla is flagged draft.
13. **Links:** README, demo docs and Devpost docs point to the new routes. Live URLs answer 200.
