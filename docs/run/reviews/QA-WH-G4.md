# QA-WH-G4: human-style QA of Witching Hour

Date: 2026-12-03. Build: main at 51c3a70, local `dist`, served by `tools/serve`. Headless Chromium, one browser at a time, at 390x844 and 360x640 (plus a landscape 844x390 pass). Scripted exploration, not a full e2e run.

## Walked through

First run, Start, feed, diaper, undo, medicine plan, dose, double-dose guard and override, temperature sheet, Get help now, Handoff, Night, offline reload and offline logging, rotate.

## Results

| # | Finding | Severity | Status |
|---|---|---|---|
| 1 | Copy said "1 weeks" and "crying logged 1 times" (wrong plural). | P2 (copy) | Fixed: wording no longer needs a plural (`en.ts`, `p0.spec.mjs` updated). |
| 2 | "Sleep entry: none yet" and "Last sleep entry" read oddly for a caregiver. | P2 (copy) | Fixed: "Sleep: ..." / "Last sleep: ...". |
| 3 | Get help now lists only 2 cited items (temperature at 38C or higher under 3 months; dehydration), plus the "not a full list" line and local emergency number fallback. Correct under the clinical rules, but thin. | P1 (content) | Not fixed. Needs more verified quotes from the Clinical lane. |
| 4 | "Feed left" or "Feed right" alone shows "Feeding now, since ..." until "Feed done" (under More). A tired caregiver may not know to end it. | P1 (UX) | Not fixed. Suggest: Feed done on Home while a feed runs. |
| 5 | "Ready to use without internet. OK" bar stays on every tab until dismissed, and the Undo toast sits above the tab bar over the log buttons for 10 s. | P2 (UX) | Not fixed. Core UI (skeleton). |
| 6 | Override of the guard asks for a typed reason; the typed reason is the only typing in the app. Guard message works: "Too soon ... Next dose allowed at ...". | Info | Works as designed. |

## Checked and fine

- Primary buttons (feed, diaper, sleep, More, Get help now, dose, override, Undo, tabs) are 56 px tall at both sizes. The When chips are 48 px (secondary).
- No horizontal scroll at 390, 360 or landscape.
- Undo of a logged event removes it from status and Night.
- Double-dose guard blocked the second dose, showed the gap you entered, and the override needs a reason. No dose amounts anywhere.
- Offline: reload works, logging works offline.
- No reassurance wording found. Night tab says "Nothing here is a target or a norm."
- Plan fields start empty, labelled "From your prescription/label".

## Not checked

Contrast measurement (axe in CI covers it), WebKit, Bangla (not part of this app), live URL, full 1000-run property suite, screen reader pass.
