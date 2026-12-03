# DS-WH Witching Hour design overhaul: DONE

- Lane: Witching Hour. Branch `ds-wh`. Owned: `apps/witching-hour/**` (+ docs/design, THIRD-PARTY, devlog, DECISIONS appends). Skeleton untouched.
- Direction (Koushik): warm, calm, clean, modern; soft rounded; one accent (candle amber #F2A65A) on warm near-black, bone text. Brief: `docs/design/witching-hour.md`.
- Fonts: Fraunces (SOFT, latin, 62 KB) + Plus Jakarta Sans (latin, 27 KB), OFL-1.1, npm `@fontsource-variable/*`, bundled and precached; no CDN. Imported from `apps/witching-hour/fonts.ts` (outside src: the package file names hold the word the copy lint bans; they are not copy).
- Styled: every control and state (hover, press, focus-visible, disabled, pressed with check icon), inputs incl. date, scrollbars, selection, tab dock with own icons, help bar, toast, sheets with grabber, alerts, quotes, lists, empty states, first run, desktop frame. Own 24 px line icons (`src/glyphs/icons.ts`) as CSS masks.
- Ghost timer: bone ghost in a low candle glow inside a 28 px card, Fraunces numerals 40 to 48 px. Presence logic unchanged.
- Frame: shell one screen tall, only content scrolls; nothing sits under the dock (fixed an axe target-size hit on the bottle sheet). Main gets tabindex 0 (scrollable-region-focusable). Offline notice waits while an undo toast shows.
- Markup: inline styles in Tabs/Temp replaced by classes; running-feed line moved into the status chip row. No behavior, copy or test changes.
- Mobbin: visible, 5 searches, ideas logged in `docs/design/references.md`. myfront not used (Koushik).
- Checks: typecheck ok; `npm run check` ok (WH first-load JS 42.5 KB gzip); `npm test` 30 files / 185 tests pass; WH e2e `E2E_APP=witching-hour npm run e2e` 24/24 pass incl. axe 0 serious/critical, offline, network silence, 360x640.
- Screens: 15 P0 screens x 390x844 and 1280x800 in `docs/demo/screens/wh-*` via `apps/witching-hour/scripts/shots.mjs`.
- Skipped: WebKit run; live-URL e2e (not deployed). Stale old-design shots left untouched: wh-bottle-steps-390, wh-demo-dose-blocked-390, wh-demo-home-1280, wh-more-coping-390, wh-night-week-390, wh-temp-alert-390x844, wh-why-390x844.
- Risks: tab and grid icons match by position (comment in styles.ts); `:has()` needs Safari 15.4+ / Chrome 105+ (only cosmetic rules use it, except the one-toast rule).
- Devlog: entry 2026-12-03 08:55 DS-WH.
