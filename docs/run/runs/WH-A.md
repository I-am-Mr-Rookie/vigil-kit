# WH-A: Witching Hour data, theme, scaffold
Status: PARTIAL (WH-01, WH-04, WH-07 done; WH-03, WH-05, WH-06 data in place, engine-dependent checks pending)
Changed (apps/witching-hour only): src/data/{eventTypes,rules,citedBlocks,theme}.ts, src/data/generated/citations.ts (from scripts/gen-citations.mjs, verified quotes only), src/copy/en.ts, src/glyphs (hand-made SVG paths), src/screens (placeholder home + ghost), src/config.ts, candle colors in vite config and icon, test/data.test.ts.
Rules: wh.fever_under_3m enabled (Q-010 verified); wh.wet_diaper_min disabled (reason in code). Blocks: Q-011..Q-015 enabled; coping_putdown, coping_shake, emergency_number disabled with reasons.
Checks: typecheck ok, lint ok (boundary patterns already in eslint.config.js cover WH-02, planted import not tested), npm run build ok, npm run check ok (WH 13.0 KB gzip), vitest apps/witching-hour 6 tests pass (citations match verified quotes, label keys, contrast, no pure white).
Skipped: loadRules check (SK-20 not landed), fixture test for flipping verified (WH-05), event-type validate-sample test (needs SK-13), WH-02 planted-import test, design references (none consulted, no Mobbin), skills not opened.
Risks: wh.temp ageBand field is required; the ghost opacity is fixed at floor until WH-10. config firstRun/help shapes follow CONTRACT.md; help items reuse block ids as catalog keys holding the verbatim quote.
Devlog: appended.
