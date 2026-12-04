# Dengue Vigil design revision R2 (approved by Koushik, 2026-12-03)

This file replaces the Dengue Vigil look in DESIGN-SPEC sections 3, 5.1 to 5.4 and the DV parts of 6, 7 and 12. Witching Hour is unchanged. Where this file and DESIGN-SPEC disagree for Dengue Vigil, this file wins. Every clinical rule, every verified quote and every data rule stays as it is.

The look: a calm grey page, white cards, black ink, one amber flame, red only for the hospital. One layout only. No room scene, no green, no Baloo.

The reference images are in `docs/design/ui-v2/screens/` (`dv-*.png`, 2x renders: 780 x 1688 for 390 x 844, and 720 x 1280 for 360 x 640). The Bati and icon drawings are in `docs/design/ui-v2/assets/dv/` as ready SVG files. Use them as they are.

## 1. Tokens

`#FFFFFF` is allowed in DV day for the card surface, the dock, text on black or red, and Bati's cut lines. It is still banned in Witching Hour.

| Token | Day | Night | Use |
|---|---|---|---|
| page | `#EFF0F2` | `#000000` | page background |
| card | `#FFFFFF` | `#1C1C1E` | cards, tiles, top circles, language pill |
| hero | `#FFFFFF` | `linear-gradient(165deg,#343437,#1D1D1F)` | the Today hero card |
| ink | `#141414` | `#F2F2F3` | text, ring arc, Bati body, timeline fill |
| ink2 | `#6B6B70` | `#A3A3A9` | secondary text |
| ink3 | `#B4B4B9` | `#55555A` | non-text only: timeline ticks, today's outline |
| line | `#E2E3E7` | `#2E2E31` | 1 px borders, ghost buttons |
| chip | `#E3E4E8` | `#2C2C2E` | chips (chip text is `ink`, never `ink2`) |
| tab | `rgba(255,255,255,.94)` | `rgba(28,28,30,.94)` | tab bar, with `backdrop-filter: blur(16px)` |
| tabOn | `#ECEDF0` | `#3A3A3D` | active tab pill |
| track | `#E7E8EB` | `#2C2C2F` | ring track, timeline track |
| btn / btnInk | `#141414` / `#FFFFFF` | `#EDEDEE` / `#111111` | primary button |
| flame / flameCore | `#F2A33A` / `#FFD98C` | same | Bati flame and the Spark only |
| red | `#D32F2F` | `#D4382D` | hospital pill, the 22 px hospital mark, Go header |
| redSoft / redInk | `#FCE9E7` / `#FFFFFF` | `#3A1A16` / `#FF9A8C` | Go header at night uses redSoft + redInk |
| cut | `#FFFFFF` | `#2C2C2E` | Bati's cut lines (eye, rim, dots, card) |
| shadow | `0 10px 30px rgba(20,20,20,.05)` | `none` | cards, tiles, circles |
| scrim | `rgba(0,0,0,.3)` | `rgba(0,0,0,.3)` | behind sheets |

Category colours, the green accent, `stitch`, `thread`, `gold` and the room-scene palette are deleted for DV. Alert cards (SK-7) map: urgent tint `redSoft`, due tint `chip`, note tint `card`.

**Contrast pairs** (the data test checks these, WCAG 2.2):

| Pair | Day | Night |
|---|---|---|
| ink on page | 16.16 | 18.77 |
| ink on card | 18.42 | 15.21 |
| ink2 on page | 4.65 | 8.37 |
| ink2 on card | 5.30 | 6.78 |
| ink2 on hero (night: its lightest stop `#343437`) | 5.30 | 4.95 |
| btnInk on btn | 18.42 | 16.14 |
| white on red | 4.98 | 4.77 |
| redInk on redSoft (night Go header) | n/a | 7.66 |
| ink on chip | 14.50 | 12.46 |
| ink on tabOn | 15.74 | 10.13 |

`ink3` (2.06 / 2.30) is decorative only and never carries text. The day Go header is white on `red`.

## 2. Type

| Face | Package (self-hosted, OFL-1.1) | Use |
|---|---|---|
| Figtree, variable 300 to 800 | `@fontsource-variable/figtree`, latin file | all Latin text and numbers |
| Newsreader italic | `@fontsource-variable/newsreader`, latin italic file | WHO and CDC quotes only |
| Noto Sans Bengali, variable | already installed | all Bangla |

Remove Baloo 2 and Baloo Da 2 from DV (fonts, aliases, package.json, THIRD-PARTY). The Bangla digit boxes (0.62 em) stay.

| Role | Size / weight / line height | Notes |
|---|---|---|
| Page title | 32 / 800, tracking -0.03em | lowercase with a period: `today.` `log.` `more.` `settings.` (Bangla: আজ, লিখুন, আরও, সেটিংস, no period) |
| Screen title | 26 / 700, centred | "Check for warning signs" |
| Big elapsed number | 46 / 700, tracking -0.035em, line 1.05, tabular | 40 at 360 wide. Units 21 / 500 `ink2`, gap 3 before and 8 after |
| Hero line 1 | 16 / 600 | 15 at 360 |
| Grey line | 13.5 / 400 `ink2` | 12.5 at 360 |
| Section heading | 18 / 700, tracking -0.01em | "The watch", "Log now" |
| Caps label | 12 / 700, tracking 0.16em, uppercase, `ink2` | Bangla 13, tracking 0.02em, no uppercase |
| Body strong | 16 / 600 | rows, card titles |
| Quote | Newsreader italic 18.5 / 1.38, curly quotes | Bangla quotes: Noto 15.5 normal |
| Source label | 11 / 700, tracking 0.14em, uppercase `ink2` | "WHO", "CDC" |
| Button | 16.5 / 600 | 15.5 at 360 |
| Tab label | 11.5 / 600 | |

Bangla body line height 1.5.

## 3. Frame: the dock option

Add one skeleton option: `ui.dock.placement: "beside" | "above"`, default `"beside"`. Witching Hour keeps `"beside"`. Dengue Vigil uses `"above"`.

With `"above"`:
- The tab bar uses the existing FRAME_WIDE and FRAME_NARROW numbers, unchanged (68 tall, radius 34, sides 12, bottom 14; at 360: 60, 30, 10, 10). It takes the full width between its side insets. Background `tab` with blur, 1 px `line` border, shadow `0 8px 30px rgba(0,0,0,.08)`. Four items; the active item gets a `tabOn` pill, radius 27.
- The hospital pill is centred horizontally, `dockGap` (8, at 360: 6) above the tab bar. Height 56, radius 28, padding 0 22 0 8, background `red`, text white, shadow `0 8px 22px rgba(211,47,47,.32)` (night `0 6px 18px rgba(0,0,0,.6)`). Inside: a 40 px circle `rgba(255,255,255,.2)` with the hospital glyph 18, a 10 px gap, then two stacked lines: the language in use 15 / 700, the other language 11.5 / 600 (Noto for Bangla, Figtree for English). It keeps both languages at every width (dengue-vigil R9.6). On the Go screen it gets the ring `0 0 0 3px page, 0 0 0 5px red`.
- A 150 px fade from transparent to `page` (at 62%) sits behind both, so content scrolls under them. Page bottom padding 176 so the last item clears the pill.
- z-order: sheets 9, pill 10. The pill is never covered.

## 4. Today (DV-S3, DV-S4, DV-S4s, DV-S5, DV-S6)

PNGs: `dv-today.png` (open), `dv-today-bn.png` (due, Bangla), `dv-today-night.png` (past 48 h, night), `dv-today-before.png` (before), `dv-today-s.png` and `dv-today-s-guide.png` (360 x 640), `dv-today-s-bn-night-guide.png` (360, Bangla, night).

Order from the top, page padding 12 16:

1. **Top row**, 48 tall, 10 below. Left: language pill (48 tall, padding 0 16, radius 24, `card`, 14 / 600, shows the other language's name). Centre: patient name 19 / 700 (17 at 360) and "Illness day {n}" 12.5 / 500 `ink2`. Right: 48 circle `card` with the person glyph 22, opens the person switch (Patients and family). The old Watch / Add person pills leave Today. Note-level alerts, including the cited Q-006 note, stay on Today below the main content (DESIGN-SPEC 5, "notes below"); they do not move to More (Koushik's decision 2026-12-04).
2. **Seven-day strip**, 7 equal columns, gap 4, 12 below. Cell 58 tall (50 at 360), radius 16: weekday 11.5 / 500 `ink2`, day number 17 / 600. Past days: a 4 px `ink` dot under the number. Today: `card` fill and 1.5 px `ink3` border. Later days: weekday and number `ink2` / 400. Illness day 1 is the first cell. It is a list with `aria-label`.
3. **Alerts** (SK-7 cards), when any are open. Urgent and due alerts sit above the main content. Note-level alerts, including the Q-006 note, sit below it (`ui.notesInScreen`). Rule 12.4 is measured with the Q-006 note shown.
4. **Hero card**, `hero` background, radius 32 (28 at 360), padding 20 18 18 (16 16 14 at 360), centred, `shadow`.
   - Ring: SVG viewBox 0 0 200 200, drawn 184 px (164 at 360), 12 below. Track: circle r 88, stroke 10, `track`. Arc: the same circle, `ink`, stroke 10, round caps, starts at 12 o'clock, length = `arcShare` of the circumference. Spark: circle r 5.5, `flame`, at the arc tip, day only, hidden when there is no arc.
   - Bati in the ring centre, size 0.56 of the ring (103 px; 92 at 360), nudged up 4% (`translate(-50%,-46%)`). State from `batiState`: `bati-doze.svg` before the watch, `bati-card.svg` when due, `bati-lit.svg` otherwise.
   - Line 1, then line 2 (3 below), as in the table below.
   - Primary button, full width, 56 tall, radius 28, `btn` / `btnInk`, 16 above. With a watch: check glyph 20 + "Check warning signs now" (`dv.today.checkNow`), opens the check. Before: "The fever has come down" (`dv.watch.feverDown` or the existing key), opens the Start sheet.
   - At 360 x 640: min-height 336, flex column, the button gets `margin-top:auto`. **12.4: the button top is at y ≥ 384 and its bottom is above the hospital pill** (the reference render measured 394 to 450; with the FRAME_NARROW dock the pill top is 508).
   - No interval chosen: the five interval chips (30, 60, 120, 180, 240 min, 48 tall, radius 24, no default selected) sit in the hero between line 2 and the button.
5. **Bangla draft chip**, Bangla only: "বাংলা খসড়া, পর্যালোচনা চলছে", centred, 28 tall, radius 14, `chip`, 12 / 600, 8 px overlap upwards (margin -8 0 10). It sits below the hero so the button does not move.
6. **"If in doubt" line**: a 22 px `red` rounded square (radius 7) with the white hospital glyph 14, then "If in doubt, go to hospital now." (`app.seekCare`) 14.5 / 600, centred, margins 16 8 22. Past 48 h with the watch still open, `dv.watch.keep` replaces it, with no red mark.
7. **The watch** (only with a watch): heading "The watch", then a `card` (radius 28, padding 18 18 16, 22 below):
   - "Time since the fever came down" 13.5 `ink2`;
   - the big elapsed number (`31h 12m`; Bangla ঘণ্টা / মিনিট);
   - "since the fever came down, {weekday} {time}" (`dv.today.since`);
   - the timeline (below);
   - the window line (`dv.today.window`) 12.5 `ink2`, line 1.45, 8 above.
8. **Log now**: heading, then tiles in one row that scrolls sideways (gap 10, bleeding to the screen edges). Tile 122 wide, min 156 tall, radius 26, `card`: a 54 `ink` circle with a white glyph 24, the name 14 / 600, the value 12.5 `ink2`. With a watch: Since last urine, Vomited (last 6 h count), Temperature, Medicines (next allowed time), Clinic card. Before: Temperature, Since last urine.

**Hero lines**

| State | Line 1 (16 / 600) | Line 2 (13.5 `ink2`) |
|---|---|---|
| before | none | `dv.watch.notStarted` |
| open, no check yet | `dv.watch.firstCheck` | `dv.today.everyLine`, or `dv.watch.chooseInterval` without an interval |
| open, no interval | none | `dv.watch.chooseInterval` (plus the five chips) |
| open | `dv.today.nextCheck` (at 360: `dv.today.nextShort`) | `dv.today.lastCheckLine` (at 360: `dv.today.lastShort`) |
| due | warning glyph 18 + `dv.check.prompt` | as open |

**Timeline**: 44 tall, margins 16 6 4. Span S = max(60, h + 12) hours. Track 4 px, radius 2, `track`, at top 10. Fill: the same, `ink`, from 0 to h/S. Ticks at 24 h and 48 h: 2 x 14, `ink3`, top 5, with labels "24 h" and "48 h" (Bangla ২৪ ঘণ্টা, ৪৮ ঘণ্টা) 12 `ink2` at top 24, centred. Now dot: 16 px `ink` circle at h/S, top 4, with a 4 px `card` ring. Nothing about the ticks or fill changes at 24 h or 48 h (P-U2-9). The ticks, their labels and the window line show only while Q-001 is verified; otherwise the timeline has no markers and uses Q-004 (P-U2-19). The timeline is `aria-hidden`; the elapsed text carries the value.

**Screen-reader line** before the top row (visually hidden): "{h} hours {m} minutes since the fever came down."

## 5. Bati

Files: `assets/dv/bati-lit.svg`, `bati-doze.svg`, `bati-card.svg`, viewBox 0 0 120 120. They use literal day colours. In code, inline the same shapes and map the fills:

| Literal in the file | Token |
|---|---|
| `#141414` | `ink` |
| `#FFFFFF` | `cut` (in the hero: `card` by day, `#2C2C2E` at night) |
| `#F2A33A` | `flame` |
| `#FFD98C` | `flameCore` |

Bati is `aria-hidden`. The ring and the elapsed text carry the meaning. Bati never changes colour, size or shape with elapsed time or at 24 h or 48 h. The oil gauge is retired; dengue-vigil R14.3 is carried by the elapsed number, the timeline and the ring.

Sizes: ring 0.56 of the ring size; saved screen 150; nowhere else in this run.

## 6. Motion

| What | How |
|---|---|
| Push forward / back | 280 ms, 28 px slide plus fade, `cubic-bezier(.2,.8,.2,1)` |
| Tab switch | 180 ms fade |
| Open Go | 260 ms, 36 px rise plus fade |
| Sheet | 340 ms rise; scrim 250 ms |
| Press | scale .97, 120 ms |
| Arc | draws in over 900 ms on first show and on change |
| Spark | appears at 850 ms (300 ms scale from .2), then pulses every 2.4 s (scale 1.45, opacity .65 at 50%) |
| Flame | 2.6 s flicker (scale .95/1.06 and skew -2.5° at 30%, 1.03/.97 and 1.8° at 62%), origin bottom centre; the glow circle breathes (opacity .28, scale 1.1 at 50%). Dozing: 4.2 s, scale .92/1.04 at 50% |
| Answer | fill 160 ms, tick draw 220 ms |
| Saved screen | each block fades up 10 px, 80 ms stagger |
| Toast | 220 ms in, stays 3 s |
| Reduced motion | every animation and transition off; the elapsed time still updates |

## 7. Glyphs

Reuse the repo glyph set (today, check, log, more, hospital, person, back, chevron, droplet, bowl, thermometer, capsule, card, tick, clock, phone). Two are new, in `assets/dv/`: `icon-warn.svg` (due line) and `icon-copy.svg` (clinic card copy button). Line icons, viewBox 24, stroke 2, round caps and joins, `currentColor`.

## 8. Other DV screens (next run, not this one)

Match these PNGs with the tokens above. Copy comes from the existing keys; new keys are listed in section 9.

- **Check** (`dv-check.png`, `dv-check-night-bn.png`, `dv-check-end.png`): back circle and language pill; screen title; "Answer what you see now · {name} · {a} of {t}"; 11 thin progress bars; the Q-004 quote; one card per sign (radius 28): number 12 / 700 `ink2`, English sign 21 / 600 first, Bangla under it 15 `ink2`, three answer pills Yes / No / Not sure (52 tall, radius 26, 1.5 px `line`; selected = `ink` fill, white text, tick for No). Then the closing card (`close` line plus Q-003 WHO and Q-008 CDC quotes), then "Save check": dim (opacity .35) until all 11 are answered; an early tap shows the toast "Answer every item first", dashes the missing cards' outlines and scrolls to the first one. Yes or Not sure opens Go after 260 ms. Sign text comes from the registry.
- **Saved** (`dv-check-saved.png`): Bati holding the card at 150; "Check saved, **{time}**" 27 (400, then 700); "Added to the clinic card. Next check at {time}."; three chips (Every item answered, Clinic card, Next check {time}); WHO · CDC card; "Back to Today".
- **Go** (`dv-go.png`, `dv-go-night.png`): red header (night `redSoft` + `redInk`), radius 0 0 34 34, with a 56 hospital icon, "Go to hospital now" and the Bangla line, "Bring this phone. Show the clinic card."; Reasons recorded (or `goNone` plus the Q-003 and Q-008 quotes); call 999 and 16263 rows; open clinic card row.
- **Log** (`dv-log.png`), **Temperature sheet** (`dv-temp.png`), **Start sheet** (`dv-watch-open.png`), **More** (`dv-more.png`), **Settings** (`dv-settings-night.png`), **Clinic card** (`dv-card.png`).
- **Not designed yet:** the DV landing page and the medicines screen. Use these tokens and type; the old layout gives structure only.

## 9. Copy

Reuse an existing key whenever its English text matches. New keys (English, then Bangla DRAFT; every Bangla string must pass the R15.3 forbidden-word test):

| Key | English | Bangla DRAFT |
|---|---|---|
| dv.today.since | since the fever came down, {weekday} {time} | জ্বর কমার পর, {weekday} {time} থেকে |
| dv.today.checkNow | Check warning signs now | এখন বিপদ-লক্ষণ দেখুন |
| dv.today.window | 24 h and 48 h: typical window (CDC), not a safe-after time. | ২৪ ও ৪৮ ঘণ্টা: সাধারণ সময়সীমা (CDC), এর পরেও ঝুঁকি থাকতে পারে। |
| dv.today.nextShort | Next check in {n} min | পরের দেখা {n} মিনিট পরে |
| dv.today.lastShort | Last check {time} · every {n} min | শেষ দেখা {time} · প্রতি {n} মিনিটে |
| dv.today.draft | (Bangla only) | বাংলা খসড়া, পর্যালোচনা চলছে |
| dv.page.today / log / more / settings | today. / log. / more. / settings. | আজ / লিখুন / আরও / সেটিংস |

Next run: `no` No / না; `answerAll` Answer every item first / আগে সবগুলোর উত্তর দিন; `progress`, `close`, `savedA`, `savedBody`, `back`, `goNone`, `logged`, `undone`, `start`, `screen` Screen / পর্দা, `auto` Auto / স্বয়ংক্রিয় with "Night from 6 pm to 6 am", `language`, `patient`, `nextChip` Next check {time}. English texts are in DESIGN-SPEC section 10.

## 10. Provenance

The layout direction came from looking at a published app's screens (third-party, not copied). Every drawing, value and file here was made for Vigil Kit. Record this in `docs/PROVENANCE.md`.
