# Witching Hour design revision R2 (approved by Koushik, 2026-12-04)

This file replaces the Witching Hour look in DESIGN-SPEC sections 3.5, 5.5 and 5.6 and the WH parts of 6, 7 and 12. Where this file and DESIGN-SPEC disagree for Witching Hour, this file wins. Every clinical rule, every verified NHS and RCH quote, every safety requirement and every property stays as it is. It also resolves PENDING S2 (the ghost).

The look is the same family as Dengue Vigil R2 ([`DV-REVISION.md`](DV-REVISION.md)): night is the default, day is the same as DV day, cards are grey or white, the text is ink, the candle is amber, and red is only for Get help now. The brown candlelit palette is gone.

**Reference images:** copy `final/wh-*.png` into `docs/design/ui-v2/screens/`, replacing the old WH files. They are 2x renders: 780 x 1690 for 390 x 844, and 720 x 1282 for 360 x 640. **Drawings:** copy `assets/wh/ghost.svg`, `mobile-star.svg` and `mobile-moon.svg` into `docs/design/ui-v2/assets/wh/` and use them exactly as they are. The old `ref/wh-ghost-approved.png` is superseded by `ghost.svg`.

**Priority:** only the WH home page is P0. A realistic run covers the home page, Tonight, the dial, the ghost and the themes. The P1 and P2 restyles (section 7) are done only if credits and time remain after DV.

## 1. Themes and tokens

- **Themes:** Witching Hour gets the DV theme picker in Settings, with the same three options. Automatic means night from 6 pm to 6 am and day otherwise, then the Day and Night options. **Night is the default.**
- **Night tokens = DV night**, and **day tokens = DV day**, every row in DV-REVISION section 1, including `red`, `redSoft` and `redInk`. Use the DV values, not the mock's slightly different red.
  - The grey line is `#9B9BA1` at night and `#77777D` by day in WH.
  - `#FFFFFF` is now allowed in WH day on the same terms as in DV day.
- **Extra WH tokens** (same in both themes unless noted):

| Token | Value | Use |
|---|---|---|
| candle / candleCore | `#F2A33A` / `#FFD98C` | the candle, its glow, the now hand; nothing else |
| cream | `#F1E3D0` | the ghost body (fixed in both themes) |
| eye / hl / cheek | `#141110` / `#FFF8EE` / `#F2A08A` | ghost eyes, highlights, cheeks |
| feed / diaper / sleep | `#F5B57A` / `#8FD3C7` / `#B9A8F0` | dial marks, legend and icon circles **only**, never large fills, never text on a light background |
| feedText (day) | `#A25A1A` | feed-coloured caps text on day cards ("Feeding now · Left", the medicine plan label). At night these use `feed`. |
| edge | day `#FFFFFF`, night `#1E1E20` | 2 px edge around dial marks |
| mob | day `#141414`, night `#F2F2F3` | the hanging stars and moon (that is, `ink`) |
| warnLine / warnInk | day `#F0D9A8` / `#9A6A10`, night `#5A4A22` / `#E8B04F` | the "Too soon" card |
| glowA | day `0.75`, night `1` | multiplies the glow opacity |
| hero (night) | `linear-gradient(165deg,#2C2C2F,#19191B)` | the Tonight card |

**Why `#A25A1A` and not the mock's `#B5651D`:** `#B5651D` measures 4.34:1 on white, below the 4.5 that 12 px text needs. `#A25A1A` measures 5.23 on white and 4.59 on the day page, and looks the same.

**Contrast to add to the data test:** feedText on card (day) 5.23; ink on feed, diaper and sleep (the icon circles hold an ink icon) 10.33 / 10.80 / 8.70; feed on card (night) 9.54.

## 2. Type

This changes DESIGN-SPEC 3.5, which made Fredoka the whole WH font.

| Face | Use |
|---|---|
| Figtree (the DV package) | all UI text |
| Newsreader italic (the DV package) | NHS and RCH quotes only |
| Fredoka 600 | **only** the big elapsed numbers ("2h 10m", "12m 40s") |

| Role | Size / weight | Notes |
|---|---|---|
| Page title | Figtree 32 / 800, tracking -0.03em | lowercase with a period: `tonight.` `night.` `medicine.` `more.` |
| Big elapsed number | Fredoka 48 / 600, tracking -0.01em, line 1.05, tabular | 40 at 360. Units Fredoka 24 / 500 in `ink`, gap 2 before and 8 after |
| Caps label | 12 / 700, tracking 0.16em, uppercase, `ink2` | "SINCE THE LAST FEED" |
| Second line | 13.5 / 400 `ink2` | `wh.night.at`, "Started {time}" |
| Tile label | 14 / 600 | 12.5 at 360 |
| Top row name | 19 / 700, the age 12.5 / 500 `ink2` | "Baby", "5 weeks" |
| Legend | 12.5 `ink2` | |
| Quote | Newsreader italic, as DV | |

Remove the Fredoka-everywhere rules and any WH font package that is now unused (and its THIRD-PARTY row).

## 3. Frame

Set WH `ui.dock.placement` to `"above"`, the same frame as DV (DV-REVISION section 3): the floating tab bar, with Get help now centred above it, above sheets, never covered. That removes the last use of `"beside"`; keep the option, but no app uses it now.

**Get help now stays 56 tall** (DV-REVISION 3 and skeleton R16.6). The mock drew it 44 to 46 tall; that is not used.

## 4. The ghost (resolves PENDING S2)

Use `assets/wh/ghost.svg` as it is (viewBox 150 x 180):

- The body is always solid cream `#F1E3D0` at full strength, with no fading, in both themes.
- Black eyes, each with a white highlight dot `#FFF8EE` (r 2.4, upper right). Without the dots it reads as a goblin (Koushik).
- Pink cheeks, a smile, one arm out to the left, and the candle held low on the right.
- The ghost is 40% of the dial size. It floats 4 px over 6 s, and the flame flickers over 2.6 s. Both are off with reduced motion.

**Presence (R2.2, the same formula and values)** now drives only an amber radial glow behind the ghost:

- `presence = 0.15 + 0.85 x smooth(min(elapsed / 6 h, 1))`, `smooth(x) = x²(3 − 2x)`.
- A running feed sets presence to its 0.15 floor.
- The glow is a circle centred at (160, 166) in the 320 x 320 dial box, with radius `70 + 60 x presence` and opacity `(0.18 + 0.62 x presence) x glowA`.
- Fill: a radial gradient of `#F2A33A`, with opacity 0.55 at the centre, 0.14 at 55%, and 0 at the edge.
- The candle halo in the SVG follows it, with opacity `0.08 + 0.22 x presence`.
- The glow eases to its new value over 600 ms, and **it still updates under reduced motion**, without the easing.
- R2.2 still holds: presence is continuous and non-decreasing while time passes, and the time is always shown as text.
- Worked values for the property test: 0.15 (just fed, or a feed running), 0.40 (2 h 10 m), 0.575 (3 h), 1.00 (6 h or more).

Update DESIGN-SPEC 5.5, the ui-v2 requirements that make presence the body opacity, the WH tasks, the transitions, and the property-test wording to "glow radius and opacity".

## 5. The night dial

- **Box:** 320 x 320 viewBox. The dial is drawn 296 at 390 x 844 and 166 at 360 x 640. Ring radius R = 122.
- **Span:** 8 pm at 9 o'clock, clockwise, 22.5° per hour, to 8 am at 6 o'clock. Angle in degrees from 12 o'clock: `(270 + 22.5 x minutesSince8pm / 60) mod 360`.
- **Track:** 14 px `track`, round ends, from 8 pm to 8 am. The 8 am to 8 pm quarter is a dotted line: 2 px `ink3`, dash 1 gap 8, round caps.
- **Marks:** each has a 2 px `edge` stroke.
  - Feeds: 8 px-radius dots in `feed`.
  - Diapers: diamonds 19 px across (half-diagonal 9.5) in `diaper`.
  - Sleep: a 14 px band in `sleep` at 90%. A running sleep grows live.
- **Running feed:** a full-strength `feed` band from the feed's start to now. The other marks dim to 55%.
- **Now hand:** amber (`candle`). A 3 px line from R − 30 to R, and a 6 px-radius dot on the ring with a 2 px `edge`. It moves once a minute.
- **Labels:** 8p, 12a, 4a, 8a at R + 24, in Figtree 12 / 600 `ink2`.
- A new mark pops onto the dial over 420 ms (off with reduced motion).

## 6. The hanging mobile (back, at Koushik's request)

- Three strings hang from the Tonight card's top edge, in its corners, so they never touch the ring.
  - Left at x 22: a 30 px star on a 40 px string, opacity 0.9.
  - Left at x 68: a 24 px crescent on an 18 px string, opacity 0.85.
  - Right at 24 from the edge: a 26 px star on a 46 px string, opacity 0.85.
- Everything is 80% size at 360.
- The shapes (`mobile-star.svg`, `mobile-moon.svg`) are `mob`: white at night and black by day. The strings are 1.2 px `ink3`.
- Each one sways ±3° about its top over 8 s, ease-in-out, alternate. Animation delays are 0, 1.3 and 2.6 s. Off with reduced motion.
- This replaces DESIGN-SPEC 5.6's mobile colours and positions.

## 7. Tonight layout (WH-S2), and the other screens

**Tonight** is a no-scroll flex column:

1. **Top row**, 44 tall: the "Hand over" pill on the left, "Baby" with "5 weeks" in the middle, and a 44 px person circle on the right.
2. **Hero card**, which takes the remaining space (radius 32; night uses the `hero` gradient, day uses a white card with a shadow). It holds:
   - the mobile;
   - the dial with the ghost;
   - "SINCE THE LAST FEED";
   - the big number;
   - `wh.night.at` ("Feed right at 12:21 am");
   - the legend (feeds dot, diapers diamond, sleep band).
3. **One-tap grid**, 3 x 2, gap 8: Feed left, Feed right and Bottle (feed); Wet diaper and Dirty diaper (diaper); Sleep starts (sleep, which reads "Woke" while a sleep runs, with a 2 px inset `sleep` ring).
   - Tiles are 74 tall with radius 22, at 390. Each has a 30 px category-colour circle holding an ink icon.
   - **At 360, tiles are 52 tall** with radius 18 and a 24 px circle.

**At 360 x 640, in every state:**
- The top tile row starts at y ≥ 384.
- The last row ends at least 8 px above Get help now, which uses the DV frame: pill 56 tall, 6 above the 60 px tab bar.
- With 52 px tiles, the rows run about 386 to 498 and the pill starts at 508.
- The mock drew 56 px tiles with a 44 px pill (tiles 386 to 506, pill at 514). The pill must stay 56 (R16.6), so the tiles shrink instead (confirmed by the WH design session, 2026-12-04). The 384 e2e check is the gate.

**While a feed runs:**
- The hero shows "FEEDING NOW · LEFT" in feed colour (`feedText` by day), the running time "12m 40s" in Fredoka, and "Started {time}".
- The grid is replaced by a 2:1 row, 64 tall (56 at 360): "Feed done" (a `btn` pill with a tick) and "Switch" (a card pill in feed colour; `ink` by day).

**Toast:** it drops in at the top (top 62, or 58 at 360) over 220 ms, stays 3 s, and has Undo. It must never cover the tiles.

**Other screens** are restyles only, with the same structure and copy (P1 and P2): Night, Medicine, Get help now, More, Handoff, and the Bottle, Temperature and Crying sheets.
- **Medicine:** "Do not log it" (a `btn` pill) comes first; "Log it anyway" is a text button under it. The "Too soon" card uses `warnLine` and `warnInk`.
- **Get help now:** a red header by day and a dark red (`redSoft` with `redInk`) header at night, as DV.

**Home page (P0):**
- The wordmark row with a small ghost and the "Demo night" pill;
- a hero card (the mobile and the dial with the ghost);
- the H1 "A quiet night log for new parents.";
- the lead;
- "Demo night for judges";
- "What it does" rows with category icon circles;
- "What it does not do";
- "Open tonight" in the tab bar's place.

See `wh-landing*.png`.

## 8. Motion

| What | Value |
|---|---|
| Push | 280 ms, 28 px slide plus fade |
| Tab switch | 180 ms fade |
| Get help now | 260 ms rise from below |
| Sheet | 340 ms; scrim 250 ms |
| Ghost / flame | float 4 px over 6 s; flicker 2.6 s |
| Glow | eases 600 ms when time moves |
| New event | pops onto the dial, 420 ms |
| Toast | 220 ms in, stays 3 s |
| Mobile | ±3° over 8 s, alternate, delays 0 / 1.3 / 2.6 s |
| Reduced motion | all of the above off; **the glow still changes** |

## 9. Copy (English; WH has no Bangla)

Reuse an existing key whenever its text matches.

| Key | English |
|---|---|
| wh.toast.started (already in the spec) | {event} started, {time} |
| wh.night.started | Started {time} |
| wh.feed.switch | Switch |
| wh.med.tooSoon | Too soon |
| wh.med.in | in {d} |
| wh.sheet.logBottle | Log bottle, {v} |
| wh.sheet.saveTemp | Save {v} |
| wh.home.h1 | A quiet night log for new parents. |

**Changed:** `firstrun.does.2` and `wh.signature.alt` say the ghost "grows clearer". Both become: "Show time since the last feed, with a candle glow that grows as time passes."

The key names in the table are suggestions. Use the repo's existing naming if it differs.

## 10. Provenance

The direction came from looking at a published app's screens (third-party, used as a visual reference only, not copied). Every drawing, value and file here was made for Vigil Kit. No third-party art goes into the repo. Record this in `docs/PROVENANCE.md`.
