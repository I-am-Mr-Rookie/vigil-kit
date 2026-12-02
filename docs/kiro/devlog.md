# Kiro devlog (append-only)

time | task id | Kiro features | output | why it mattered | link

2026-12-03 03:25 | G0-01 | Crew conductor dispatch to a worker session; steering files (`autonomy`, `build-system`, `structure`, `tech`, `product`, `kiro-evidence`, `clinical-safety`, `design-language`) loaded as always-included context | Public repo, MIT license, run-control docs (RUN-STATE, RUNS, DECISIONS) | The worker followed the autonomy and git rules from steering without being re-told. It also logged the 403 on Devpost pages instead of guessing rules. | commits on `main`, `docs/run/runs/G0-01.md`

2026-12-03 04:25 | G1-SK | Spec-driven workflow (requirements -> design -> tasks), steering files as context, spec review log | Refined vigil-skeleton requirements (13 logged changes), wrote design.md with interface contract and 21 correctness properties, tasks.md with 50+ tasks | Dose rule tightened to check both sides of a proposed dose, so merged or backdated doses cannot slip under the interval; app stewards can code against one contract | PR #2 on branch g1-sk

2026-12-03 04:50 | G1-DV | Spec-driven workflow, steering (clinical-safety, build-system) as context, spec review log, correctness properties | Refined dengue-vigil requirements (18 requirements, logged changes, new R17 Disabled-until-verified and Degraded_Mode), design.md with 17 properties P-DV-1 to P-DV-17 and 10 skeleton requests, tasks.md with P0/P1/P2, deps and the minimal P0 set | Quote audit showed urine, blood, 999, 16263, defervescence and most warning-sign items unverified; the spec disables them and keeps a safe fallback instead of shipping unverified numbers. The vomiting rule moved from the unverified "more than 3 a day" to the verified CDC bounds | branch g1-dv
