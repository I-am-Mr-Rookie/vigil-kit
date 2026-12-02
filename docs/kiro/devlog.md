# Kiro devlog (append-only)

time | task id | Kiro features | output | why it mattered | link

2026-12-03 03:25 | G0-01 | Crew conductor dispatch to a worker session; steering files (`autonomy`, `build-system`, `structure`, `tech`, `product`, `kiro-evidence`, `clinical-safety`, `design-language`) loaded as always-included context | Public repo, MIT license, run-control docs (RUN-STATE, RUNS, DECISIONS) | The worker followed the autonomy and git rules from steering without being re-told. It also logged the 403 on Devpost pages instead of guessing rules. | commits on `main`, `docs/run/runs/G0-01.md`

2026-12-03 04:30 | G1-WH | Spec steward lane in Crew; steering (clinical-safety, design-language) and a cross-spec read of the skeleton design on branch g1-sk; verified-quote registry (docs/clinical/quotes.json) | Refined witching-hour requirements, design with 15 correctness properties P-WH-1..15 and 8 skeleton interface requests, tasks WH-01..WH-33 with P0/P1/P2 | The clinical registry changed the spec: only Q-010..Q-015 are verified, so Get help now has two quoted lines, the wet-diaper alert and coping advice ship disabled, no emergency number | PR g1-wh
