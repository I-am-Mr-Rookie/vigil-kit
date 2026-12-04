# run-wh1 final review, loop 2: NEEDS_CHANGES

Scope actually viewed (night, 390x844, app vs proto): night, medicine, help, tonight-6h. NOT viewed: more, crying, temp, guard, bottle, settings, feeding/sleeping, day theme, 360x640, motion frames. Those are unreviewed, not passed.
Tonight 6h: matches (ring, ghost, legend, 6 tiles, tab bar). Only accepted items differ.

1. Night: the app keeps the global top row (Hand over, "Baby", profile) above the "night." title, so the title sits at y~100. Proto has no top row; the title is at y~35 with Hand over on the right of it. Title is ~65 px lower (WH-REVISION Night header).
2. Night rows: proto rows are 2 lines ("Sleep · 1h 25m" plus "by Sam") and show 7 rows. App rows are 1 line with Undo, and the list adds "Feed done" and "Woke" rows. Row height is ~69 px in both, but the sleep duration in the row title is missing. Extra "Woke" and "Demo medicine" rows are data, not a style fault.
3. Medicine: the app shows a "Log a dose now" button inside the plan card, which is absent in proto. It is the trigger, so it is likely a needed element. Ask the owner to confirm it is in WH-REVISION.
4. Medicine: Too soon icon is a filled octagon in the app and an outline triangle in proto. Wrong shape, and the colour fill differs.
5. Medicine: the "Log it anyway" link sits behind the Get help pill at 390x844 (y~692). In proto it sits at y~517 with room. The link is partly covered, so it is hard to tap.
6. Medicine: there is no pill-shaped icon button at top right in the app (proto has one). The app has the profile button instead.
7. Help: each quote has no source label line ("NHS: HIGH TEMPERATURE (FEVER) IN CHILDREN" under each quote in proto). Missing element.
8. Help: the header block is a large 2-line title with no "A health service (NHS) says:" line and no back button; it is ~160 px tall vs ~175 px but the content differs. Add the "says:" line.
9. Help: the app adds a "NEED A BREAK" section below the list, which proto does not have. Extra element.
10. Help: the Get help pill shows a visible focus ring (red outline) in the capture. If it appears without keyboard focus, it is wrong.
11. Tab bar labels are regular weight in the app and bold in proto on every screen (Tonight, Night, Medicine, More).
