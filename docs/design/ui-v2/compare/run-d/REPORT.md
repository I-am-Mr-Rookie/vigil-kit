# Run D visual review: NEEDS_CHANGES

Priority: prototype (dv-app.html, 8081) > screens PNGs > DESIGN-SPEC. 390x844 unless noted. Medicines out of scope.
Files: `_proto-<screen>.png` (prototype, un-scaled .ph) and `_app-<screen>.png` (app). Side-by-side pairs were not composed: Playwright blocks file:// and no image tool is available. `pairs.html` (?p=<proto name>&a=<app name>) works if copied to the 8081 docroot together with the PNGs.

## Differences, most important first
1. Inner screens keep the Today header. Check, Saved, Go, Log, Settings, Clinic card render `.dv-toprow` (language pill, patient name, person circle). Prototype: Check and Go have a back circle left and a language pill right; Log and More have a "log." / "more." title row with the person circle; Settings and Clinic card have a back circle (Clinic card also a copy circle top right).
2. Settings and Clinic card back control is a "‹ More" pill (about 90x48); prototype is a round 44 px circle with a chevron.
3. More is a bottom sheet ("More" title, outlined, over the Log screen). Prototype: a full page titled `more.` 32/800 with three grouped white cards (radius about 28), no sheet.
4. Settings: app title missing (`settings.` 32/800 in prototype). Order Day, Night, Auto; prototype Auto (with "Night from 6 pm to 6 am"), Day, Night with a tick on the right. Prototype shows Language and Check every as two chevron rows; app lists CHECK EVERY chips, LANGUAGE, DIGITS, MOTION, SCREEN inline.
5. Go: app header is an inset card (x 16, y about 278, radius about 28) below the top row; prototype is a full-bleed header from y 0, radius 0 0 34 34, with back circle and language pill inside it. Prototype shows the Call 999 / Call 16263 / clinic card rows above the fold; in the app the Reasons card sits at y 548 and the call rows are below the fold.
6. Start sheet: sheet background is white (day) with a dock visible beneath; prototype sheet is page grey `#EFF0F2`, radius 32 32 0 0, covers the dock, only the pill stays above. Quote cards are grey with a left bar and centred (app) vs white, left-aligned, curly-quoted with an uppercase 11/700 source label (prototype). App is missing the eyebrow "THE WATCH" and the caps label "CHECK EVERY · YOUR CHOICE". Chips: app one row, grey, labels "2 h / 3 h / 4 h"; prototype two rows, white with 1 px line, "30 / 60 / 120 / 180 / 240 min". (Chip labels may be catalog: check copy keys.)
7. Check: quote is in a grey card with left bar and no curly quotes (prototype: plain italic text, curly quotes, caps source label). Extra `iedcr.portal.gov.bd` line under each Bangla sign (not in prototype). Answer pills `.dv-ans` are 103x50, radius 25, 1 px border; DV-REVISION 8 says 52 tall, radius 26, 1.5 px border.
8. Saved: no "Back to Today" button visible (prototype has it under the WHO · CDC card); the WHO · CDC card has no "WHO · CDC" label row. App Bati sits mid-screen (y about 320) because the note and top row push it down; prototype Bati is at the top (y about 70).
9. Top row height. `.dv-toprow` 48 tall, pill 65x48, person circle 48 (DV-REVISION). Prototype: row 44, pill 61x44, circle 44, strip at y 66; app strip at y 78. Prototype wins: 44.
10. Hospital pill. App `.vk-urgent` 209x56 r28 icon 40, two language lines; prototype 198x46 r23 icon 32, one line "Go to hospital now" (English). Spec says 56 and both languages (R9.6): ACCEPTABLE (spec and clinical rule). Colour: prototype `#E2362B`, app `#D32F2F`: ACCEPTABLE (white on `#E2362B` is below 4.5:1; the token passes at 4.98).
11. Hero primary button: app 56 tall r28; prototype 54 r27 (DV-REVISION says 56). Hero lines: app line boxes 24 tall (`.dv-hero-1`, `.dv-hero-2`); prototype 22 and 18. Hero is 351 tall vs 347.
12. Tab bar: app `.vk-dock` 366x68 at x 12, items 91x56; prototype `nav.tabs` 362x66 at x 14, items 87x52. Spec says 68 / 12 (R2 section 3): spec and prototype disagree, prototype wins, ask owner.
13. Today "The watch" card: app 258 tall; prototype 229. App has an extra `.dv-marker.dv-keep` line ("Keep watching until a clinician confirms recovery.") at 0 h 25 m; prototype shows it only past 48 h. Heading `.dv-sec` is at x 16; prototype x 20.
14. Today note alert sits between the "If in doubt" line and The watch (y 567 to 717), pushing The watch down 150 px. DV-REVISION: notes below the main content. Unclear if that means below the hero or below Log now. ACCEPTABLE for existence (Koushik decision 2026-12-04), position needs an owner call.
15. Note card and the "Demo" bar appear on every tab (Check, Saved, Go, Log, More, Settings, Clinic card). Prototype has none. "Demo" bar is demo-only: ACCEPTABLE. Note on non-Today tabs: not in any design.
16. Log tiles: icon circle at tile y +16, name at +80; prototype icon +20 to +28 (content centred in tile), value text up to 2 lines. "LAST 24 HOURS" vs prototype "TODAY" heading (copy catalog: check).
17. Clinic card dates are ISO ("2026-12-01 10:18") vs weekday and time ("Tue 8:40 pm") in the prototype. Missing the back/copy circles (see 2). A "Bangla draft, under review" chip is present (acceptable, R15 draft rule).
18. Temperature sheet (night): white 2 px outline around the sheet and the dock under it; prototype sheet is flat, covers the dock.
19. Toast: app `.vk-toast` sits on top of the hospital pill (y 696 to 748 overlapping the pill at 698); prototype toast is at y 660 to 710, above the pill (16 px gap above). First-run "Ready to use without internet" toast also overlaps content.
20. Today strip weekday order Mo..Su (app, locale) vs Su..Sa (prototype): ACCEPTABLE (locale), but it shifts the cells.
21. Focus ring: after programmatic clicks, `.vk-dock-item` shows a 2 px black outline (More tab, Settings and Clinic card shots). Check that it is `:focus-visible` only.
22. 360x640 Today (demo, interval chosen): `.dv-primary` y 434 to 490, pill 508 to 564: passes 12.4 (top >= 384, bottom above 508). Reference measure 394 to 450; the 40 px offset is the Demo bar plus the note. Without an interval, the button bottom is 533 (over the pill 508): only the no-interval state, which has the chips.

## Matches (prototype = app)
Landing at 390: h1 32/800 at the same y after the 30 px page offset, ring 184, buttons 56, sticky dock and pill positions equal. Today: strip cells 48x58 r16, hero r32, ring 184, Bati 103, "If in doubt" mark 22 r7, timeline 44 with 24 h / 48 h labels, tiles 122x156 r26, tile icon 54, big number 46/700, tab bar r33 to 34, pill centred.

## Motion
No frames: Playwright's screenshot forces finite animations to their end state, so paused currentTime frames show the final state (motion/README.md). Compared from CSS and `document.getAnimations()`:
- Same: scrim 250 ms; toast 220 ms, cubic-bezier(.2,.8,.2,1); arc 900 ms; spark 300 ms at 850 ms delay, pulse 2.4 s (1.45, .65); flame 2.6 s keyframes; doze 4.2 s; glow; tick draw 220 ms (delay 50 ms); Saved stagger 80 ms, 420 ms each, 10 px; log rowIn 320 ms, -8 px; press scale .97 (answer pill .96); tab switch (app WAAPI 280 ms present on tab click).
- Different: sheet rise 350 ms (app `vk-lsheet`) vs 340 ms (prototype, spec); screen push in the prototype is a 280 ms 28 px slide with a separate 180 ms `out` fade on the old screen, Go 260 ms 36 px, fade 180 ms. The app shows one 280 ms animation for a tab click, so the 180 ms fade for tab switches, the 36 px Go rise and the 28 px push offsets were not confirmed.
- Reduced motion: app `html[data-motion=reduced]` rule present.

## Not captured (state not reachable)
Today due (Bangla) and past 48 h (night): the app reads the clock once, a Date.now override did not move it. Day-theme Log, Go, More and Temperature, and Bangla check: not captured. `_app-saved.png`, `_app-go-night.png`, `_app-log-night.png`, `_app-more-night.png`, `_app-temp-sheet-night.png`, `_app-settings-night.png` are night (auto theme after 6 pm); `_app-settings-day.png` is day.
