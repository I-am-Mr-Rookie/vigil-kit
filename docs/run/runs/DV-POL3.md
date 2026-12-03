# DV-POL3 report (Dengue Vigil lane, G6 critic fixes 4, 5, 7)

Status: DONE. Branch dv-pol3 from origin/main 01427a8. Owned paths only: apps/dengue-vigil/**, docs/demo/screens/dv-*.

- Bangla draft mark: in Bangla the app-owned top bar gets one slim row, "বাংলা খসড়া, পর্যালোচনা চলছে" (key dv.lang.draftMark, itself draft), with a pencil and a dashed outline (shape and words, not color). Top bar is on every screen, so first run, home, settings, help and about all carry it. Not rendered in English. Per-block DRAFT tags unchanged. No clinical text or quote changed.
- Tab bar: no sideways scroll. Tabs wrap onto two rows, each label on one line at 12.9 px, tabs 48 px or taller. Measured at 360 and 390 px, bn and en: nav scrollWidth = clientWidth, no label clipped. On a short screen the alert list now shrinks first (scrolls inside), so the tabs are never pushed under the hospital bar (the new e2e caught this on the first build in en at 360x640).
- Desktop (>=1100 px): app-owned aside left of the app: hourglass mark, what it is, does / does not do, "If in doubt, go to hospital now", demo links ./?lang=en and ./?lang=bn. Follows the current language. No clinical claims.
- Checks: typecheck ok; lint ok; DV unit 28/28 (fast); both apps build; npm run check all ok (skeleton, copy, citations, repo, secrets, size); DV e2e 44/44 local chromium incl. new apps/dengue-vigil/e2e/polish.spec.mjs (9 tests, axe zero serious/critical at 360 bn/en and desktop bn/en).
- Screens: 94 dv-* shots refreshed (390x844 bn/en night/day, 1280x800 bn night, en day). 360x640 pass (4 combos x 16 screens) viewed in a temp folder, not committed; shots.mjs gained DV_SHOTS_360 and DV_SHOTS_DIR.
- Skeleton need (not done): a nav overflow option ("4 tabs + More") in core would save one tab row; the app cannot hide tabs because shared e2e opens Settings as the last visible nav button.
- Skipped: WebKit pass, live URL check (not deployed), full test suite (memory). docs/design/dengue-vigil.md "Known limits" still says labels wrap; Design lane owns it.
- Risk: in Bangla at 360x640 the top bar (102 px) plus two tab rows leave less room for main when alerts and the undo bar show at once; main keeps at least 64 px and scrolls.

Devlog: entry appended to docs/kiro/devlog.md.
