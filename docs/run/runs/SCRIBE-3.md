# SCRIBE-3: control files refresh. Status: DONE (PR in report)

- Sources: git log origin/main (e249076), `gh pr list --state merged` (#37..#50), docs/run/runs/*.md, docs/run/reviews/QA-*.md, main-checkout `git diff` (read only).
- RUN-STATE: gates met vs pending (G1, G2 met; G3, G4, G5 evidence in, conductor to accept; G6..G8 pending), last green e249076, main CI 3fae357 failure flagged, SK-UPD in flight, Tools counts, Model note (design lanes in Kiro Crew on Claude Opus 5.5 at high effort).
- RUNS: DV-E, WH-E, CTRL-01 rows closed; added WH-F, SK-J, QA-WH-G4, QA-DV-G5, CL-03b, DS-WH, DS-DV, WH-BINS, DS-DV2, DS-WH2, RD-FG1, SK-UPD, SCRIBE-3. Times from PR created/merged (Dhaka).
- DECISIONS: design-overhaul order and widest-appeal direction; Bangla '?' corruption root cause (non-UTF-8 save path, per CL-03 report); WH-BINS real bug, property kept.
- Devlog: added the missing WH-F entry (taken from the uncommitted line in the main checkout, which was not touched); QA catches entry (labelled QA, not hooks); P-WH-5 property catch (seed -1302283137, shrunk input, fix 3a32033, 1000-run rerun 8/8).
- Not verified: why 3fae357 CI failed; SK-UPD scope (no report, inferred from RD-FG1 finding); Mobbin counts for other lanes; credits.
- Risk: the main checkout still has its uncommitted WH-F devlog line; discarding it is safe once this PR merges.
