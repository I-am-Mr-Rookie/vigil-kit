# SK-C report

Status: PARTIAL (all P0 code done; Playwright and engine-dependent parts left)

- DONE SK-50 (prefs.ts: language and digit style in meta via injected `MetaStore`; `coreCatalogs`, `withCore`), SK-51 (`makeFormatter`, Bangla digits), SK-60 (`contrastReport`, `contrastRatio`, `SEVERITY_SHAPE`, neutral theme passes AA), SK-62 (Timer, LogButton, LogSheet taps only, UndoBar 10 s).
- PARTIAL SK-61: AppShell `banner` slot (pinned above content), help button always shown, AlertStack/AlertBanner/WhyView done. Not done: theme toggle, Playwright, measured targets.
- PARTIAL SK-64: LanguageToggle, DigitStyleToggle done. Not done (not mine): HandoffView, Transfer, ReviewNotice.
- PARTIAL SK-65: FirstRun, About, DeleteAll done as components. Not done: offline notice, persistence request, wiring in mountApp.
- Checks: tsc clean, eslint skeleton clean, `npm test` 25 pass, `npm run build` ok (WH bundle 9.6 KB gz).
- Public surface changed (ui entry only; api snapshot updated): new exports AlertBanner, AlertStack, SeverityMark, WhyView, LogButton, LogSheet, Timer, UndoBar, About, DeleteAll, DigitStyleToggle, FirstRun, LanguageToggle, contrastRatio, SEVERITY_SHAPE, coreCatalogs, withCore, loadLangPrefs, saveLang, saveDigits, meta key consts. `AppShell` gained optional `banner`; `mountApp` now merges core catalogs.
- Also: `src/constants.ts` appended (WCAG, format constants); `makeFormatter` implemented in `src/time/format.ts`; devDependency happy-dom (MIT).
- Catalog key conventions: LogSheet option labels `<labelKey>.<option>`, checklist `<labelKey>.<itemId>`. Bangla core strings are status `draft`.
- Risks: some UI size literals (ring SVG geometry) sit in Log.tsx, SK-03 check may flag them. Timer takes `fmt` and `tone` props. Not tested in a real browser.
