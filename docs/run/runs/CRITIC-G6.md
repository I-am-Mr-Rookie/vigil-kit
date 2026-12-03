# CRITIC-G6

Status: DONE
Report: `docs/run/reviews/G6-critic.md`
Base: origin/main 2fc426b (CI success)

- Official rules re-read via exa; no new steering conflicts (OFFICIAL-SOURCES.md still accurate).
- Scores: Impact 7, Tech 7, Design 7, Innovation 6, Presentation 5 = 32/50.
- Recommendation: Skeleton Crew.
- Live check (Playwright, 390x844 and 1280x800): WH passes the 30-second test. DV fails for English readers: Bangla default, language toggle only in Settings, which is off-screen in a 556 px tab bar.
- DV-LANG is not on main, not in RUNS, no open PR.
- Clinical audit: no reassurance, dose or diagnosis text found. Findings: first-run and chrome Bangla is draft with no on-screen mark; "Log it anyway" overrides the guard (README says "blocks").
- Skeleton story proven by api-surface.snap.txt and check:skeleton.
- Top fixes: DV language picker, demo script and video, Kiro screenshots, draft mark, DV tab fit.
- Checks run: gh run list (main success). Skipped: live source re-fetch, axe, offline, WebKit.
- Devlog entry: not added (owned by conductor; this item writes only the review files).
