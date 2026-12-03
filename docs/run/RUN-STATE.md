# RUN-STATE

Updated: 2026-12-03 07:10 (Asia/Dhaka) by CTRL-01

## Current gate
G1 DONE: five specs refined, critic review `docs/run/reviews/G1-critic.md` (scores 4/4/3/4/3), fixes applied in G1-FIX (PR #9).
G2 Walking skeleton (due 10:00): criteria met on evidence. Interface frozen (`skeleton/CONTRACT.md`, api snapshot test). CI on main green (`gh run list`: 8185eb3 success, efeb31e success). Both shells live: /healthz 200 on both URLs at 07:10 (`docs/demo/LIVE-URLS.md`); RD-B live e2e 32/32 at 07:06. Conductor to accept.
Next: G3 Core proven (due 16:00): full property gate at 1,000 cases (`npm run test:full`); G4 Witching Hour live (22:00); G5 Dengue Vigil live (12-04 08:00).

## Top alerts
- Kiro credits: unknown (no tool shows it).
- Machine memory is low (about 1.8 GB free) and `.worktrees/` holds 36 worktrees. Heavy builds or full suites may fail. Disk use not measured.

## Lanes
| Lane | State |
|---|---|
| Conductor | active |
| Spec steward | idle; G1 and G1-FIX merged |
| Core | idle; SK-A..SK-I merged (P0 engine, UI shell, handoff, transfer file, mountApp) |
| Witching Hour | WH-E in flight (PR #38); WH-A..D merged |
| Dengue Vigil | DV-E in flight (PR #37); DV-A..D merged |
| Clinical sources | idle; CL-01..03 merged, 49/49 quotes verified |
| Guardrails and QA | idle; GQ-01, GQ-02 merged (e2e 32 pass) |
| Release | idle; RD-A, RD-B merged (deploy, live smoke every 6 h) |
| Critic | G1 done; next at G4 |
| Scribe | CTRL-01 (this) |

## In-flight dispatches
DV-E (PR #37, open), WH-E (PR #38, open), CTRL-01. Both PRs show verify and e2e passing at last read. See `RUNS.md`.

## Last green commit
`8185eb3` (merge of PR #36), main CI success. Repo: https://github.com/I-am-Mr-Rookie/vigil-kit

## Blockers
None on the critical path.

## Next actions
1. Conductor: accept DV-E and WH-E, then merge serially.
2. Core: SK P0 gaps (tasks.md shows 27 ticked, 22 open); run `npm run test:full` for G3.
3. Reconcile task ticks (see `RUNS-CHECKPOINT-0710.md`).
4. Release: apply the 'Difference vs steering' table in `docs/run/OFFICIAL-SOURCES.md` (YouTube, under 3 min, demo shots).
5. QA: human-style pass for G4 (WebKit, offline, rotate, Bangla).

## Clinical status
49 of 49 quotes verified (`node docs/clinical/check-quotes.mjs`, CL-03). 999 is shown only through verified Q-023 (national portal page; 999.gov.bd fails TLS and is not used). 16263 (Q-022) is a health advice line, not an emergency line. Bangla warning signs come from the official IEDCR list (Q-B01..B07), kept apart from the WHO English items and paired by meaning. All Bangla strings remain DRAFT.

## Reviews for Koushik
1. Bangla drafts need your review: app strings, and the IEDCR-to-WHO pairing in `docs/clinical/BANGLA-DRAFT.md`.
2. `.kiro/steering/tools.md` was added by outside agent input (omp); confirm the note in `docs/PROVENANCE.md` is what you want.
3. Copy says "DRAFT translation" on Bangla blocks. Decide when to drop it (only after your review).
4. 999 and 16263 policy as shown: 999 as emergency number via Q-023 only; 16263 labelled advice line. Confirm.
5. Devpost video must be public on YouTube and under 3 minutes. You record and upload it.
6. Bonus categories are left blank (autonomy rule). Decide in the form.
7. Check Kiro credits balance; this run cannot see it.
8. Keep the laptop awake and on until 2026-12-05 04:00. Memory and disk pressure risk on this machine.

## Tools
Tools: exa about 13/~150 (OR-01 2, CL-03 11; CL-01 and CL-02 counts not in their reports), Mobbin 0/~30 (workers cannot see @mobbin; not used), context7 0 (no report mentions it), playwright MCP used by WH-B, WH-C, WH-D, DV-C, DV-D (localhost only). Skills: search-first (CL-03), systematic-debugging and ponytail (SK-H).
