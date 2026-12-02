# Kiro devlog (append-only)

time | task id | Kiro features | output | why it mattered | link

2026-12-03 03:25 | G0-01 | Crew conductor dispatch to a worker session; steering files (`autonomy`, `build-system`, `structure`, `tech`, `product`, `kiro-evidence`, `clinical-safety`, `design-language`) loaded as always-included context | Public repo, MIT license, run-control docs (RUN-STATE, RUNS, DECISIONS) | The worker followed the autonomy and git rules from steering without being re-told. It also logged the 403 on Devpost pages instead of guessing rules. | commits on `main`, `docs/run/runs/G0-01.md`
2026-12-03 04:25 | G1-CG | Spec steward dispatch; spec-driven refinement with review logs; correctness properties P-CG-1..12 and P-RD-1..15 mapped to requirements and tests; hook design incl. live hook moment | requirements, design, tasks for clinical-guardrails and release-and-demo | Found a real inconsistency: 320 narration words at 115 wpm exceeds the 160 s cap (now 300 words); deep-dive window mismatch resolved | PR #4

2026-12-03 04:25 | G1-SK | Spec-driven workflow (requirements -> design -> tasks), steering files as context, spec review log | Refined vigil-skeleton requirements (13 logged changes), wrote design.md with interface contract and 21 correctness properties, tasks.md with 50+ tasks | Dose rule tightened to check both sides of a proposed dose, so merged or backdated doses cannot slip under the interval; app stewards can code against one contract | PR #2 on branch g1-sk
