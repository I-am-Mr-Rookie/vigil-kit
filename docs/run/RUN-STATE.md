# RUN-STATE

2026-12-03 16:00: Crew run ended. Work continues as one-task Kiro CLI runs (UI v2). Last green live deploy: main db5b057 at about 13:10, e2e:live 76 passed (RD-DEP4 report on branch rd-dep4).

Updated: 2026-12-03 10:45 (Asia/Dhaka) by SCRIBE-3

## Current gate
Met (from evidence):
- G1 DONE: critic review `docs/run/reviews/G1-critic.md`, fixes in G1-FIX (PR #9).
- G2 DONE: interface frozen, both shells live, CI green (RD-B live e2e 32/32 at 07:06).

Evidence in, conductor to accept (nothing here is a verdict):
- G3 Core proven (due 16:00): RD-FG1 ran `npm run test:full` at 1,000 cases on 3fae357: 186/186 pass. Skeleton `tasks.md` ticks are not reconciled (SK-01..08 and SK-61..65 still show open although built). A conductor check is needed before calling skeleton P0 done.
- G4 Witching Hour live (due 22:00): human-style QA done (`docs/run/reviews/QA-WH-G4.md`, PR #42). Its P1 items 3 and 4 were fixed in DS-WH2 (PR #49). Live e2e 55/55 (RD-FG1).
- G5 Dengue Vigil live (due 12-04 08:00): human-style QA done (`docs/run/reviews/QA-DV-G5.md`, PR #43). P0 Bangla corruption fixed (PRs #43, #44). 49/49 quotes verified. Live e2e 55/55. Open P2: default person name (core), offline-notice Bangla word, S-017 missing from the SOURCES.md table (the app now shows the official host).

Pending: G6 category decision (12-04 12:00), G7 freeze (12-04 18:00), G8 release (12-04 20:00). Critic reviews for G4 and G5 not yet run.

## Top alerts
- RD-FG1 WebKit finding: a fresh install shows a false "Update ready" and closes an open sheet (`skeleton/ui/registerSw.ts`). SK-UPD is in flight (worktree `.worktrees/SK-UPD`, no PR yet).
- CI on main (`gh run list`): 3fae357 failure, e249076 success, ef4ca38 success. The 3fae357 failure was not diagnosed here. RD-FG1 ran the full gate locally on that commit and it passed.
- Kiro credits: unknown (no tool shows it). Machine memory is low and many worktrees exist.
- `check:citations` does not scan for runs of `?` (CL-03 report suggests `?{3,}`; Guardrails lane).

## Lanes
| Lane | State |
|---|---|
| Conductor | active |
| Spec steward | idle |
| Core | SK-UPD in flight; SK-A..SK-J merged |
| Witching Hour | idle; WH-A..F, WH-BINS, DS-WH, DS-WH2 merged |
| Dengue Vigil | idle; DV-A..E, DS-DV, DS-DV2 merged |
| Clinical sources | idle; CL-01..03b merged, 49/49 verified |
| Guardrails and QA | idle; GQ-01, GQ-02, QA-WH-G4, QA-DV-G5 merged |
| Release | idle; RD-A, RD-B, RD-FG1 merged |
| Critic | G1 done; next at G4 and G5 |
| Scribe | SCRIBE-3 (this) |

## In-flight dispatches
SK-UPD (Core), SCRIBE-3. See `RUNS.md`. Merged since 07:10: #37 DV-E, #38 WH-E, #39 CTRL-01, #40 WH-F, #41 SK-J, #42 QA-WH-G4, #43 QA-DV-G5, #44 CL-03b, #45 DS-WH, #46 DS-DV, #47 WH-BINS, #48 DS-DV2, #49 DS-WH2, #50 RD-FG1.

## Last green commit
`e249076` (merge of PR #50, main CI success). Repo: https://github.com/I-am-Mr-Rookie/vigil-kit

## Blockers
None on the critical path.

## Next actions
1. Conductor: accept SK-UPD when it lands; reconcile skeleton task ticks; run the G4 and G5 critic reviews.
2. Guardrails: add a `?{3,}` scan to the citations check.
3. Core: default person name, offline-notice wording, tel and source link target size (QA-DV-G5 #3, #5, #6).
4. Release: demo kit and Devpost per `docs/run/OFFICIAL-SOURCES.md`.

## Model note
Design lanes (DS-WH, DS-DV, DS-WH2, DS-DV2) ran in Kiro Crew on the Claude Opus 5.5 model at high effort, at Koushik's request.

## Clinical status
49 of 49 quotes verified (`node docs/clinical/check-quotes.mjs`). 999 is shown only through verified Q-023. 16263 (Q-022) is a health advice line. Bangla warning signs come from the official IEDCR list (Q-B01..B07). All Bangla strings remain DRAFT.

## Reviews for Koushik
1. Bangla drafts need your review: app strings, and the IEDCR-to-WHO pairing in `docs/clinical/BANGLA-DRAFT.md`.
2. `.kiro/steering/tools.md` was added by outside agent input (omp); confirm the note in `docs/PROVENANCE.md` is what you want.
3. Copy says "DRAFT translation" on Bangla blocks. Decide when to drop it (only after your review).
4. 999 and 16263 policy as shown: 999 as emergency number via Q-023 only; 16263 labelled advice line. Confirm.
5. Devpost video must be public on YouTube and under 3 minutes. You record and upload it.
6. Bonus categories are left blank (autonomy rule). Decide in the form.
7. Check Kiro credits balance; this run cannot see it.
8. Keep the laptop awake and on until 2026-12-05 04:00. Memory and disk pressure risk on this machine.
9. Design direction chosen: widest-appeal (warm, calm, clean) per app, see DECISIONS 10:45.

## Tools
Tools: exa about 16/~150 (OR-01 2, CL-03 11, CL-03b 3; CL-01 and CL-02 counts not in their reports). Mobbin: DS-WH 5 searches, DS-DV 3 of 15 per their reports, about 8/~30; other lanes not counted. context7: no report mentions it, not counted. playwright MCP used by WH-B, WH-C, WH-D, DV-C, DV-D, DS-DV2 (localhost and live URLs only). Skills read: search-first, systematic-debugging, ponytail, design-taste-frontend, frontend-design, accessibility, bengali-nlp.
