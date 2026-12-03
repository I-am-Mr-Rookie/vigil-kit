# Devpost: how Kiro was used (DRAFT)

Every claim links to a file. The long form is [`docs/kiro/evidence-map.md`](../kiro/evidence-map.md). Anything not used is stated as not used.

## Spec-driven development

Five specs in `.kiro/specs/` (vigil-skeleton, witching-hour, dengue-vigil, clinical-guardrails, release-and-demo). Kiro refined drafts into EARS requirements, wrote designs with correctness properties mapped to requirement ids, and wrote tasks tagged P0, P1, P2. Each requirements file has a review log. A critic lane checked the result: [`docs/run/reviews/G1-critic.md`](../run/reviews/G1-critic.md).

Against vibe coding: the specs changed what shipped. The quote registry showed that most dengue warning signs, 999, and 16263 were not yet verified, so the spec disabled them with a safe fallback until a clinical lane verified them.

## Steering

Nine always-included files in `.kiro/steering/`. The one that mattered most is `clinical-safety.md`: no unsourced numbers, no reassurance, no doses. It changed the vomiting rule from an unverified count to verified bounds ([`docs/kiro/devlog.md`](../kiro/devlog.md), G1-DV).

## Hooks

Three on-save hooks in `.kiro/hooks/` run the skeleton vocabulary check, the copy lint, and the citation check. None has fired on a real problem so far, and the write-up does not claim one. The same checks run in CI and caught a real finding once (a number with a unit in a skeleton comment), as a CI check, not a hook.

## Property-based testing

- Real catch: fast-check shrank a counterexample in the Witching Hour 7-day bins (seed -1302283137). Unit tests had not covered the window edge. Fixed in the app ([`docs/run/runs/WH-BINS.md`](../run/runs/WH-BINS.md)).
- Test fix, not a product catch: seed 1509973262 failed because the test's id source was not order-preserving ([`docs/run/runs/WH-VOID.md`](../run/runs/WH-VOID.md)).
- Requirements covered: dose guard, rule engine against a reference model, handoff keeps every alert, bundle tamper, merge laws, undone events. See `skeleton/test` and `apps/*/test`.

## Crew

The whole build ran as Crew lanes in separate worktrees: Core, Witching Hour, Dengue Vigil, Clinical sources, Guardrails and QA, Release, Spec steward, Critic. 51 dispatches as of 2026-12-03 10:45 ([`docs/run/RUNS.md`](../run/RUNS.md)). One lane found a WebKit bug and handed it to the Core lane with a repro ([`docs/run/runs/RD-FG1.md`](../run/runs/RD-FG1.md), [`docs/run/runs/SK-UPD.md`](../run/runs/SK-UPD.md)).

## MCP

exa read official pages that plain fetch could not (Devpost rules, WHO, DGHS, IEDCR, NHS) with public queries only. Playwright drove local and live browser checks. Mobbin gave design references, logged in [`docs/design/references.md`](../design/references.md).

## IDE, CLI, Web, Crew

Used: Kiro Crew for the build. TODO for Koushik: say honestly whether the Kiro IDE, CLI, or Web were also used (for example for MCP setup or specs), and how they felt different. The repo records only Crew.

## Custom agents and powers

None used in the run. TODO for Koushik: confirm.

## Not shown yet

Screenshots of Kiro itself (spec view, hook firing, property-test output, Crew lanes) are not in `docs/kiro/screens/`. TODO for Koushik.
