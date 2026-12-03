# DS-DV2: Dengue Vigil polish. Status: DONE, PR #48 (branch ds-dv2)

- Changed (app only): `apps/dengue-vigil/src/appCss.ts`, `apps/dengue-vigil/src/screens/screens.tsx`; 90 `docs/demo/screens/dv-*` refreshed (390x844 bn/en x night/day, 1280x800 bn night and en day).
- 1 Bottom chrome: tabs are one slim row (54 to 56 px, was 72), about 4.5 tabs show at 360 to 390 px, the row scrolls sideways with an edge fade; undo is one row (56 px, was 75); hospital bar 72 px (was 80) and full width; the day/night switch shows only on the Settings tab. Tabs + hospital bar: 136 px (16% of 844, 21% of 640). Nothing scrolls under a bar.
- 2 Tab labels: 12.9 px computed, one line, targets 54 px tall, 64 px or more wide.
- 3 Digits: the "0 à¦®à¦¿à¦¨à¦¿à¦Ÿ" glyph is already Bangla zero U+09E6 (checked in the DOM); Anek Bangla draws à§¦ as an oval. Probe of every tab in bn: no Latin digit except "0 1 2 3" on Settings, the label of the Western-digits choice (meant). Raw "S-017" source label now shows the official host (iedcr.portal.gov.bd).
- 4 Hierarchy: info notes are quiet (no shadow, text buttons, 48 px targets); the quote inside the watch is a thin-rule aside (text unchanged, verbatim English); the Home heading is a quiet label with air above, so the watch card leads.
- 5 Other P0 screens (signs, meds, card, help, handoff, transfer, settings, person switcher): same tab/undo/bar fixes apply; no other default-looking element found.
- Checks: `npm run typecheck` ok; `npm run lint` ok; `npm test` 185/185; `npm run build` both; `npm run check` ok (DV 46.0 KB gzip); `E2E_APP=dengue-vigil npm run e2e` 29/29 incl. axe, offline, network, perf. Probe (360x640 and 390x844, bn/en, night/day, 7 tabs = 56 states): axe 0 serious/critical, no U+FFFD or "??".
- Not changed: clinical text, quotes, rules, catalogs, skeleton, Witching Hour.
- Skipped: a real "4 tabs + More" menu and theme switch inside the Settings page need core changes (skeleton/ui/App.tsx renders nav and bar); done here with CSS instead. `docs/design/dengue-vigil.md` not updated (not my path).
- Open, not mine: S-017 is missing from the `docs/clinical/SOURCES.md` table (Clinical lane); default person name "à¦¨à¦œà¦°à¦¦à¦¾à¦°à¦¿" in English mode (core, QA-DV-G5 #5).
- Risks: CSS relies on core order (Settings = last tab, theme switch = second-last bar button). Scrolling tabs are less discoverable than a More menu. WebKit not checked.
