# RUNS (dispatch ledger)

Rebuilt 2026-12-03 07:10 (Asia/Dhaka) by CTRL-01; rows from WH-F on added 10:45 by SCRIBE-3 from reports, `git log` and `gh pr list`. "Issued" was not recorded for most rows; the PR column gives opened and merged times (Dhaka) instead. "n/r" = not recorded. Deadlines were set in each dispatch message, not logged here.

| RID | lane | tasks | owned paths | issued | deadline | status | report | PR (opened to merged) |
|---|---|---|---|---|---|---|---|---|
| G0-01 | Conductor/G0 | G0 preflight | `docs/run/**`, `docs/kiro/devlog.md`, `.gitignore`, `LICENSE` | 2026-12-03 03:21 | 03:46 | DONE | `docs/run/runs/G0-01.md` | #1 03:23 to 03:24 |
| G1-SK | Spec steward | vigil-skeleton design, interface contract | `.kiro/specs/vigil-skeleton/**` | n/r | n/r | DONE (merged, no report file) | devlog | #2 03:30 to 03:35 |
| CL-01 | Clinical sources | verified source registry | `docs/clinical/**` | n/r | n/r | DONE (merged, no report file) | `docs/clinical/SOURCES.md` | #3 03:33 to 03:33 |
| G1-CG | Spec steward | clinical-guardrails, release-and-demo specs | `.kiro/specs/**` | n/r | n/r | DONE (merged, no report file) | devlog | #4 03:33 to 03:37 |
| G1-DV | Spec steward | dengue-vigil spec | `.kiro/specs/dengue-vigil/**` | n/r | n/r | DONE (merged, no report file) | devlog | #5 03:42 to 03:42 |
| G1-WH | Spec steward | witching-hour spec | `.kiro/specs/witching-hour/**` | n/r | n/r | DONE (merged, no report file) | devlog | #6 03:42 to 03:44 |
| SK-A | Core | SK-01,02,04,05,06,08 | `/skeleton/**`, root tooling | n/r | n/r | DONE | `docs/run/runs/SK-A.md` | #7 03:47 to 03:54 |
| CR-G1 | Critic | G1 review | `docs/run/reviews/**` | n/r | n/r | DONE | `docs/run/reviews/G1-critic.md` | #8 03:47 to 03:48 |
| G1-FIX | Spec steward | critic fixes 3,4,7,8 | `.kiro/specs/**` | n/r | n/r | DONE | `docs/run/runs/G1-FIX.md` | #9 03:52 to 03:52 |
| CL-02 | Clinical sources | quotes, per-item warning signs | `docs/clinical/**` | n/r | 04:45 | DONE | `docs/clinical/CL-02-report.md` | #10 03:53 to 03:53 |
| RD-A | Release | RD-05 walking-skeleton deploy | `scripts/deploy.mjs`, Railway, `docs/demo/LIVE-URLS.md` | n/r | n/r | DONE | `docs/run/runs/RD-A.md` | #11 04:02 to 04:03 |
| SK-C | Core | SK-50,51,60,62; parts of 61,64 | `/skeleton/**` | n/r | n/r | PARTIAL | `docs/run/runs/SK-C.md` | #12 04:05 to 04:12 |
| GQ-01 | Guardrails and QA | SK-03, SK-07, CG-06 (checks, CI, hooks) | `tools/checks/**`, `.github/**`, `.kiro/hooks/**` | n/r | n/r | PARTIAL | `docs/run/runs/GQ-01.md` | #13 04:07 to 04:34 |
| SK-B | Core | SK-10..16 | `/skeleton/**` | n/r | n/r | DONE | `docs/run/runs/SK-B.md` | #14 04:12 to 04:46 |
| SK-C2 | Core | api-surface snapshot path fix (main red after #12) | `/skeleton/**` | n/r | n/r | DONE (merged, no report file) | PR #15 | #15 04:25 to 04:27 |
| TS-1, TS-2 | Conductor (outside input) | tools and skills steering | `.kiro/steering/**`, `docs/PROVENANCE.md` | n/r | n/r | DONE | `docs/PROVENANCE.md` | #16 04:42, #17 04:44 (merged same minute) |
| SK-B2 | Guardrails and QA | check:skeleton finding in `testing/arb.ts` | `/skeleton/**` | n/r | n/r | DONE | devlog | #18 04:54 to 04:55 |
| OR-01 | Release | official Devpost rules | `docs/run/OFFICIAL-SOURCES.md` | n/r | n/r | DONE | `docs/run/runs/OR-01.md` | #19 04:55 to 04:57 |
| WH-A | Witching Hour | WH-01,04,07 (+data for 03,05,06) | `/apps/witching-hour/**` | n/r | n/r | PARTIAL | `docs/run/runs/WH-A.md` | #20 05:03 to 05:08 |
| DV-A | Dengue Vigil | DV-02 + scaffold, data, copy, theme | `/apps/dengue-vigil/**` | n/r | n/r | PARTIAL | `docs/run/runs/DV-A.md`, `DV-02.md` | #21 05:07 to 05:12 |
| SK-D | Core | SK-20..26, 30..32 (rule engine, Dose_Guard) | `/skeleton/**` | n/r | n/r | DONE | `docs/run/runs/SK-D.md` | #22 05:14 to 05:20 |
| DV-B | Dengue Vigil | DV-11,13,14,17,18 | `/apps/dengue-vigil/**` | n/r | n/r | PARTIAL | `docs/run/runs/DV-B.md` | #23 05:31 to 05:39 |
| SK-E | Core | SK-40..45 (merge, bundle, handoff, perf) | `/skeleton/**` | n/r | n/r | DONE | `docs/run/runs/SK-E.md` | #24 05:32 to 05:45 |
| WH-B | Witching Hour | WH-02,03,05,06,08,10 | `/apps/witching-hour/**` | n/r | n/r | PARTIAL | `docs/run/runs/WH-B.md` | #25 05:35 to 05:42 |
| SK-F | Core | mountApp boot (shell wiring) | `/skeleton/**` | n/r | n/r | DONE | `docs/run/runs/SK-F.md` | #26 05:42 to 05:50 |
| WH-C | Witching Hour | WH-12..19, 29 (real browser run) | `/apps/witching-hour/**` | n/r | n/r | DONE | `docs/run/runs/WH-C.md` | #27 06:05 to 06:07 |
| DV-C | Dengue Vigil | browser-run fixes, setup day, day/night | `/apps/dengue-vigil/**` | n/r | n/r | PARTIAL | `docs/run/runs/DV-C.md` | #28 06:06 to 06:12 |
| GQ-02 | Guardrails and QA | Playwright harness, network silence, offline, axe | `tools/e2e/**`, `.github/**` | n/r | n/r | DONE | `docs/run/runs/GQ-02.md` | #29 06:16 to 06:46 |
| SK-G | Core | shell extras (help, theme toggle, handoff/transfer tabs) | `/skeleton/**` | n/r | n/r | DONE | `docs/run/runs/SK-G.md` | #30 06:23 to 06:25 |
| DV-D | Dengue Vigil | design pass, wording, pinned hospital button | `/apps/dengue-vigil/**` | n/r | n/r | PARTIAL | `docs/run/runs/DV-D.md` | #31 06:24 to 06:32 |
| WH-D | Witching Hour | design pass, temp sheet, crying, transfer | `/apps/witching-hour/**` | n/r | n/r | DONE | `docs/run/runs/WH-D.md` | #32 06:30 to 06:36 |
| SK-H | Core | QA F3: no reload on first SW install | `/skeleton/**` | n/r | n/r | DONE | `docs/run/runs/SK-H.md` | #33 06:35 to 06:40 |
| CL-03 | Clinical sources | verify Q-020..025, official Bangla Q-B01..07 | `docs/clinical/**` | 2026-12-03 ~06:45 | 08:00 | DONE | `docs/clinical/CL-03-report.md` | #34 06:51 to 06:56 |
| SK-I | Core | QA F4, seen alerts, tabs, transfer spacing | `/skeleton/**` | n/r | n/r | DONE | `docs/run/runs/SK-I.md` | #35 06:54 to 07:00 |
| RD-B | Release | RD-06 redeploy, RD-20 live smoke | `scripts/**`, `.github/workflows/live-smoke.yml`, `docs/demo/LIVE-URLS.md` | n/r | n/r | DONE | `docs/run/runs/RD-B.md` | #36 07:06 to 07:10 |
| DV-E | Dengue Vigil | verified 999 and Bangla, target sizes, P0 e2e | `/apps/dengue-vigil/**` | n/r | n/r | DONE | `docs/run/runs/DV-E.md` | #37 07:10 to 07:18 |
| WH-E | Witching Hour | bins, week view, age band, demo, bottle steps, e2e | `/apps/witching-hour/**` | n/r | n/r | DONE | `docs/run/runs/WH-E.md` | #38 07:11 to 07:24 |
| CTRL-01 | Conductor scribe | control files refresh 07:10 | `docs/run/**`, devlog | 2026-12-03 07:10 | 08:00 | DONE | `docs/run/RUNS-CHECKPOINT-0710.md` | #39 07:14 to 07:16 |
| WH-F | Witching Hour | WH-12 grid in bottom 40%, WH-22 diaper tally, voided-events property | `/apps/witching-hour/**` | n/r | n/r | DONE | `docs/run/runs/WH-F.md` | #40 07:34 to 08:09 |
| SK-J | Core | multi-subject switcher, alert roll-up (P-SK-16) | `/skeleton/**`, DV flag | n/r | n/r | DONE | `docs/run/runs/SK-J.md` | #41 07:36 to 08:11 |
| QA-WH-G4 | Guardrails and QA | human-style QA of Witching Hour, copy fixes | `docs/run/reviews/**`, WH copy | n/r | n/r | DONE (2 P1 items left to DS-WH2) | `docs/run/reviews/QA-WH-G4.md` | #42 08:17 to 08:23 |
| QA-DV-G5 | Guardrails and QA | human-style QA of Dengue Vigil, Bangla corruption, tap targets | `docs/run/reviews/**`, DV | n/r | n/r | DONE (P2 items open) | `docs/run/reviews/QA-DV-G5.md` | #43 08:25 to 08:41 |
| CL-03b | Clinical sources | restore Bangla lost as ? in 9 quotes and 2 docs | `docs/clinical/**` | n/r | n/r | DONE | `docs/run/runs/CL-03.md` | #44 08:46 to 08:50 |
| DS-WH | Witching Hour | design overhaul (candle palette, fonts, icons) | `/apps/witching-hour/**` | n/r | n/r | DONE | `docs/run/runs/DS-WH.md` | #45 08:55 to 08:58 |
| DS-DV | Dengue Vigil | design overhaul (ink/indigo, Bangla fonts, hourglass) | `/apps/dengue-vigil/**` | n/r | n/r | DONE | `docs/run/runs/DS-DV.md` | #46 09:21 to 09:26 |
| WH-BINS | Witching Hour | P-WH-5 shrunk counterexample, bins edge fix | `/apps/witching-hour/**` | n/r | n/r | DONE | `docs/run/runs/WH-BINS.md` | #47 09:29 to 09:32 |
| DS-DV2 | Dengue Vigil | polish: slim bottom chrome, tab labels, hierarchy | `/apps/dengue-vigil/**` | n/r | n/r | DONE | `docs/run/runs/DS-DV2.md` | #48 09:51 to 10:05 |
| DS-WH2 | Witching Hour | polish: home layout, Feed done, help source and coping quotes | `/apps/witching-hour/**` | n/r | n/r | DONE | `docs/run/runs/DS-WH2.md` | #49 09:59 to 10:12 |
| RD-FG1 | Release | full gate on main, redeploy, SW update checks, live screenshots | `scripts/**`, `tools/e2e/**`, `docs/demo/**` | n/r | n/r | DONE (WebKit finding for Core) | `docs/run/runs/RD-FG1.md` | #50 10:35 to 10:38 |
| SK-UPD | Core | WebKit false "Update ready" on first install (RD-FG1 finding, skeleton/ui/registerSw.ts) | `/skeleton/**` | n/r | n/r | IN FLIGHT (worktree sk-upd at e249076, no PR yet; no report file) | none on main | none |
| SCRIBE-3 | Conductor scribe | control files refresh 10:45 | `docs/run/**`, devlog | 2026-12-03 10:40 | 11:20 | IN FLIGHT | `docs/run/runs/SCRIBE-3.md` | this PR |
