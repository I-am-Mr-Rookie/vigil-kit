---
inclusion: always
---

# Build system (how this Crew run is organized)

Specs say **what**; Kiro decides **how** in `design.md` and `tasks.md`. The conductor orchestrates and integrates, lanes build in short isolated dispatches, a critic reviews, and gates decide.

This is the run system Koushik used in earlier hackathons, adapted for a run with no human orchestrator: fresh timeboxed workers, separate file ownership, one integrator, and acceptance only on evidence. The conductor plays the orchestrator role from start to finish.

## Sources of truth

1. Specs: `requirements.md` (what), `design.md` (how, with correctness properties), `tasks.md` (plan and status). Task checkboxes are the progress record.
2. `main`: always green, and the only branch that deploys.
3. `docs/run/RUN-STATE.md`: current gate, lanes, in-flight dispatches, last green commit, blockers, next actions, and **Reviews for Koushik**. Refresh it at every merge and at least hourly.
4. `docs/run/RUNS.md`: one row per dispatch (RID, lane, spec task ids, owned paths, issued, deadline, status, report).
5. Append-only logs: `docs/run/DECISIONS.md` and `docs/kiro/devlog.md`.

## Lanes and ownership (one writer per path)

| Lane | Owns | Starts |
|---|---|---|
| Conductor | Plan, dispatch, merges to `main`, `docs/run/` control files, gates, messages to Koushik | T0 |
| Spec steward | `.kiro/specs/**`; requirement change control after G1 | T0 |
| Core | `/skeleton/**` | G1; publishes the interface contract first |
| Witching Hour | `/apps/witching-hour/**` | G2 |
| Dengue Vigil | `/apps/dengue-vigil/**` | G2 |
| Clinical sources | `docs/clinical/**` | T0 |
| Guardrails and QA | `.kiro/hooks/**`, automated checks, CI, end-to-end and accessibility harness | G1 |
| Release | Railway services, README, `docs/kiro/evidence-map.md`, `docs/demo/**`, `docs/devpost/**` | G2 for the walking-skeleton deploy; full time from 2026-12-04 12:00 |
| Critic (read-only) | `docs/run/reviews/**` | Gates G1, G4, G5, G7 |

- If a lane needs a change in another lane's paths, it asks the owner, who makes the change and merges it.
- After G2, skeleton interface changes need conductor approval, and the same merge must update both apps.
- After G1, only the spec steward changes requirements. It edits `requirements.md`, appends to that spec's "Kiro review log" (what, why, impact), and then updates the design and tasks.

## Dispatch protocol

1. **Issue.** A dispatch is one spec task, or a few related ones, for one lane. It states:
   - the RID (for example `WH-07`), lane, and task ids;
   - the owned paths;
   - acceptance: the linked acceptance criteria plus the merge gate;
   - an absolute deadline in Asia/Dhaka time, 30 to 60 minutes after issue.

   Record the dispatch in RUNS before work starts.
2. **Fresh and isolated.** Each dispatch starts with fresh context. It reads only its dispatch, the steering, its spec tasks, and the files it touches. It works in its own branch or worktree, writes only its owned paths, and never edits the `docs/run/` control files.
3. **Use the time.** Finish early only when the work is verified done. Five minutes before the deadline, stop starting new implementation: verify, commit on the dispatch branch, and report.
4. **Report.** Write `docs/run/runs/<RID>.md` in at most 20 lines: status (DONE, PARTIAL, BLOCKED), what changed, checks run with results, skipped work, risks, and the devlog entry. Signal the conductor with one line, `<RID> <STATUS> <report path>`. Otherwise work silently.
5. **Accept.** The conductor checks the evidence and reruns the merge gate itself. A DONE without evidence goes back with one line saying what is missing. On acceptance: merge, tick the tasks, update RUNS and RUN-STATE, and push.
6. **Retry.** A task that fails twice gets a third dispatch with explicit root-cause debugging: reproduce, isolate, fix, verify. If it fails a third time, mark it BLOCKED, log it, apply the compression rules, and move on.
7. **Parallelism.** There is no fixed cap. Issue every ready dispatch whose owned paths do not overlap, within the limits of machine resources and credit burn. Serialize merges and heavy builds, and never give two dispatches the same objective.

## Gates

**Merge gate (every merge to `main`):**
- type check;
- unit and property tests (fast mode);
- citation check, copy lint, and skeleton vocabulary check;
- both apps build;
- end-to-end smoke test of each app touched.

If anything is red, the merge does not happen.

**Full gate (about every 3 hours, and at every milestone):** the merge gate, plus:
- property tests at the full case count;
- every end-to-end journey, including offline and network silence;
- the accessibility scan;
- a smoke test of the live URLs after deploy.

**Human-style QA (G4, G5, G7):** a QA dispatch uses each app in a real browser the way a tired caregiver would: tap, scroll, resize, rotate, go offline, switch language, and recover from mistakes. It files bugs, wrong numbers, confusing words, and awkward UX as tasks. Scripted tests alone never pass a milestone.

### Milestones (Asia/Dhaka)

| Gate | Due | Passes when |
|---|---|---|
| G0 Preflight | T0 + 20 min | These are checked: GitHub, Railway, and Kiro auth; the autonomy window; credits. The public repo is created and the drafts are pushed. RUN-STATE and RUNS are initialized. The preflight message is sent. |
| G1 Specs owned by Kiro | 2026-12-03 07:00 | Kiro has refined all five specs and logged the changes in their review logs. Each `design.md` has correctness properties mapped to requirement ids. Each `tasks.md` has P0/P1/P2 tags, dependencies, and requirement links. The critic's spec review is addressed. |
| G2 Walking skeleton | 2026-12-03 10:00 | The skeleton interface is frozen. CI is green. Both app shells are deployed on Railway at working URLs. |
| G3 Core proven | 2026-12-03 16:00 | Skeleton P0 is done. Every core property passes at the full case count. |
| G4 Witching Hour live | 2026-12-03 22:00 | The Witching Hour P0 journeys pass end-to-end tests on the live URL. Human-style QA is done. |
| G5 Dengue Vigil live | 2026-12-04 08:00 | The Dengue Vigil P0 journeys pass end-to-end tests on the live URL. Every shipped clinical quote is verified. Human-style QA is done. |
| G6 Category decision | 2026-12-04 12:00 | Skeleton Crew if G4 and G5 pass; otherwise Costume Contest with Witching Hour. Log the decision and notify Koushik. |
| G7 Freeze | 2026-12-04 18:00 | From here on: P0 fixes, docs, and evidence only. |
| G8 Release and handoff | 2026-12-04 20:00 | The release-and-demo spec is done and the release is tagged. The GitHub revision shows `/.kiro`. The live URLs are checked from a logged-out browser. The Devpost draft is filled and the handoff is sent. |
| Hard stop | 2026-12-05 03:00 | No more changes. |

If the run starts after 2026-12-03 04:00, shift G1 to G3 by the delay. Never shift G6 to G8.

## Compression (cut P2 first, then P1; never cut a P0 safety item)

- **G3 more than 3 hours late:** drop the skeleton P2 items. Phone-to-phone transfer falls back to file export and import.
- **G4 not met by 2026-12-04 02:00:** drop the Witching Hour P1 items and fix P0 only.
- **G5 not met by 2026-12-04 10:00:** cut Dengue Vigil to its minimal P0 set and drop the rest. That set is: the timeline, the warning-sign check, urine and vomiting alerts, and "Go to hospital now" with the clinic card, in both languages.
- **At any time:** if a safety property is failing or a clinical quote is unverified, disable that rule rather than ship it.

## Heartbeat and recovery

- Every hour, the conductor checks merges, ticked tasks, gate status, credit burn, and how fresh RUN-STATE is. If the critical path has made no progress for 90 minutes, it re-plans (split, reassign, or cut scope) and logs the change.
- A dispatch past its deadline with no report counts as a failed attempt. Reissue what remains as a fresh dispatch.
- Anyone starting or resuming work reads RUN-STATE, RUNS, and recent DECISIONS first, and never redoes ticked work.
- Keep `main` deployable. Deploy after each milestone and verify the live URLs.

## Reviews

At G1, G4, G5, and G7, the critic scores the entry against the five Kiroween criteria and the clinical-safety rules. It cites evidence (a file, test, or screenshot) and ranks the top fixes by score gained per hour of work. The conductor decides what to act on and logs it.

## Git

- Make small commits that reference spec task ids, with conventional messages. Push `main` after every merge.
- Tag `v1.0.0-kiroween` at G8.
- After the hard stop, make no commits to `main` until judging ends, unless Koushik says otherwise.
- Stage named files only. Never commit caches, build output, media binaries, logs, or secrets.
