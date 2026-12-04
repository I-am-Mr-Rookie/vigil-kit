# How Kiro built Vigil Kit

Every claim links to a file in this repo. The long form is [`docs/kiro/evidence-map.md`](../kiro/evidence-map.md) and the log of every use is [`docs/kiro/devlog.md`](../kiro/devlog.md). Where something was not used, or did not work, this page says so.

## Kiro surfaces: Crew, CLI, IDE, Web

- **Kiro Crew** ran the build: separate lanes in their own worktrees (Core, Witching Hour, Dengue Vigil, Clinical sources, Guardrails and QA, Release, Spec steward, Critic). 51 dispatches by 2026-12-03 10:45 ([`docs/run/RUNS.md`](../run/RUNS.md)). One lane found a WebKit-only bug and handed it to Core with a repro, and Core fixed it with 4 unit tests ([`RD-FG1`](../run/runs/RD-FG1.md), [`SK-UPD`](../run/runs/SK-UPD.md)).
- **Kiro CLI** (3.8.1) ran the UI v2 work headless, one task file per run. Runs UI2-02 to UI2-06 are in the devlog.
- **IDE:** Koushik tried the Kiro IDE early on. It suits someone who reads each change as Kiro writes it. He wanted more autonomy, speed and control, so he moved the build to Crew and the CLI.
- **Web:** not used for this hackathon.

## Custom agents

Four agents in [`.kiro/agents/`](../../.kiro/agents/). Each one has its own tools, its own MCP servers, and file and shell permissions that Kiro enforces.

| Agent | Job | MCP it may call | Cannot |
|---|---|---|---|
| `vk-orchestrator` | Reads the task, delegates to the three sub-agents in order (design research, build, test, design review), loops at most twice on NEEDS_CHANGES, commits and opens the PR | all, but works through sub-agents | force-push, reset, stash, read secrets |
| `vk-designer` | Mobbin research for any screen without an approved design, then a visual review of the built screen against the approved PNGs | `mobbin`, `playwright` | write app code, tests or config |
| `vk-builder` | All code edits. Looks up library docs in Context7 before using an API the repo has not used yet | `context7` | call Mobbin, Exa or Playwright; commit or push |
| `vk-tester` | The full gate, and a self-healing loop for failing e2e tests | `playwright-test`, `playwright` | touch app source or run git |

The deny rules are in each agent file, for example `vk-builder` denies `mobbin/*`. First real run, UI2-K0: all three sub-agents started, and every MCP call ran without an approval prompt ([devlog 2026-12-04 00:53](../kiro/devlog.md), [PR #70](https://github.com/I-am-Mr-Rookie/vigil-kit/pull/70)).

What the agents did on their own judgement, in later runs:

- **The orchestrator pushed back on a stale instruction.** UI2-06's task text still described an older layout (a full-bleed scene and a patient chip). The orchestrator followed the approved PNGs and DV-REVISION instead, logged why in DECISIONS, and said so in its report.
- **The tester's own check found a layout break.** At 360 x 640 on illness day 5, a cited clinical note pushed the main button under the hospital pill. The first e2e test passed only because it measured a screen with no note, and the run report said so. The follow-up run moved notes below the main content (DESIGN-SPEC section 5), and the test now measures the real day-5 screen with the note showing.
- **The designer did not sign off.** It kept returning NEEDS_CHANGES on spacing and demo data until Koushik decided the open design question himself.

## Agent hooks

[`.kiro/hooks/`](../../.kiro/hooks/), in the v1 format that Kiro CLI V3 and IDE 1.x load:

- **PostFileSave** (3 hooks): saving a file in `skeleton/` runs the skeleton vocabulary check. Saving app strings, the README, or Devpost and demo text runs the copy lint (em dashes, reassurance, dose amounts, broken characters). Saving clinical data runs the citation check.
- **SessionStart:** puts the branch and the changed files into the agent's context before it does anything.
- **SubagentStop on `vk-builder`:** runs typecheck and the copy lint when the builder finishes. A failure sends the error back, and the builder keeps working until it passes.

Honest history: the first three hooks were written in the older `.kiro.hook` format, which the CLI does not load. They never fired, and the same checks ran in CI instead (where one caught a number with a unit in a skeleton comment). On 2026-12-04 they moved to the v1 format ([`docs/kiro/hooks.md`](../kiro/hooks.md)). After the move, CI caught that the repo's own hook test still read the old files. UI2-K0F rewrote it to check the v1 files: every hook has a trigger, every command runs a real npm script, and every on-save matcher compiles. In UI2-K0 only SessionStart left evidence: its `git status` output was in the orchestrator's context at the start. The SubagentStop gates and the on-save checks left no visible output, so they are not claimed here.

## Spec-driven development

Six specs in [`.kiro/specs/`](../../.kiro/specs/): vigil-skeleton, witching-hour, dengue-vigil, clinical-guardrails, release-and-demo, ui-v2. Each has EARS requirements, a design with correctness properties mapped to requirement ids, tasks tagged P0, P1 and P2, and a Kiro review log. A critic lane checked every property row against a requirement id and found four missing links ([`G1-critic`](../run/reviews/G1-critic.md)).

The specs changed what shipped. The quote registry showed that most dengue warning signs and two hotline numbers were not yet verified, so the spec shipped them disabled with a safe fallback until a clinical lane verified them from official pages.

## Steering

Nine always-included files in [`.kiro/steering/`](../../.kiro/steering/). `clinical-safety.md` matters most: no unsourced numbers, no reassurance, no doses. It moved the Dengue Vigil vomiting rule from an unverified count to verified CDC bounds. `tools.md` tells each lane which MCP server and which read-only skill to use for what. `kiro-evidence.md` makes every lane log its Kiro use in the devlog.

## MCP

- **Mobbin (the most important one for design).** Signed in with Koushik's account. Every screen design started from Mobbin `search_screens` on iOS health and fitness apps: 3 searches for Dengue Vigil, 5 for Witching Hour, 1 for the language switch, and 2 for the medicines screen in the first `vk-designer` run (a third call failed input validation because it left out the platform). The medicines result is a proposal that Koushik has not approved yet ([`proposals/dv-meds.md`](../design/ui-v2/proposals/dv-meds.md)). Each reference is logged as a link plus the one idea taken, and no image or asset was copied ([`docs/design/references.md`](../design/references.md)). Examples: one big number in a quiet rounded card for the feed timer, each medicine as its own rounded card, a segmented language pill in the header. Mobbin is also why `vk-designer` exists: it is the only agent allowed to call it.
- **Exa.** Read the official pages that plain fetch could not (HTTP 403): the Devpost rules, and WHO, DGHS, IEDCR and NHS clinical pages. 49 of 49 clinical quotes were checked against the official text, including the official IEDCR Bangla ([`OR-01`, `CL-03`](../kiro/devlog.md)).
- **Playwright.** Drove the apps at 390x844 before each commit and found real bugs: a sticky bar hiding the hospital button, a duplicate ghost, white inputs, duplicate alert stacks (WH-C, DV-C, DV-D in the devlog).
- **Playwright test MCP (self-healing tests).** `vk-tester` runs failing e2e tests through `test_run` and `test_debug`, takes a page snapshot, and fixes a stale locator with `browser_generate_locator`. If the product is wrong, it reports a bug instead of editing the test. It may never loosen a safety assertion (hospital button, contrast, no network calls, axe, offline). First run: one `test_list` call, which proves the server connects. The gate passed (typecheck, check, unit and property tests, build, e2e) with 0 heals, so there was nothing to heal yet.
- **Context7.** `vk-builder` looks up library docs before using a new API. First use: the font precache and two-apps-one-origin manifest questions for `vite-plugin-pwa` ([`docs/kiro/context7-notes.md`](../kiro/context7-notes.md)). It also showed that the repo does not use that plugin, because `tech.md` chose a hand-rolled service worker. The notes say so and keep the answer as reference only. The two-apps answer is the agent's own inference, since the docs have no such example.

## Property-based testing, and what it could not catch

- **Real catch:** fast-check shrank a counterexample in the Witching Hour 7-day bins (seed -1302283137). One crying start exactly 7 days back counted 0 instead of 1, because the bins were `(lo, hi]` while the overlap was `[lo, hi)`. Unit tests had not covered that edge ([`WH-BINS`](../run/runs/WH-BINS.md)).
- **Models and mutation checks:** rule engine against a reference model, dose guard against brute force, handoff keeps every alert, bundle tamper, merge laws, at 1,000 cases. In one mutation check, two planted bugs were caught with shrunk counterexamples. A third (resolve-at-fire-time) was not hit by 1,000 random cases, so it became a fixed unit test ([`SK-D`](../run/runs/SK-D.md)).
- **A test bug, not a product bug:** seed 1509973262 failed because the test's id source was not order-preserving ([`WH-VOID`](../run/runs/WH-VOID.md)).
- **What no test caught:** after the first build, 186 of 186 unit and property tests passed, and so did e2e. Koushik then tested the finished screens himself, by eye, and found the output was not good enough. The tests had approved all of it. Earlier, a unit test had compared two "?" strings and passed while the Bangla warning signs were broken on screen (QA-DV-G5). Properties check behaviour; they cannot check whether a screen looks right. This led to the UI v2 redesign and to `vk-designer`'s visual review, which compares the built screen to the approved design at fixed sizes, in day and night, in English and Bangla.

## Kiro Powers and skills

No Kiro Power is installed. Lanes used read-only skills from `~/.kiro/skills/` (frontend-design, accessibility, e2e-testing, bengali-nlp and others) as guidance only, never as code ([`tools.md`](../../.kiro/steering/tools.md)).

## What was prepared outside Kiro

Listed in [`docs/PROVENANCE.md`](../PROVENANCE.md). This includes the custom agent, hook and MCP config files, which Claude (Anthropic) drafted at Koushik's request because Kiro asks for approval before writing to `.kiro/agents`, `.kiro/hooks` and `.kiro/settings` and a headless run cannot answer. Kiro ran the agents and did the work they record.

## Not shown yet

Screenshots of Kiro itself (spec view, a hook firing, property-test output, Crew lanes, the agent picker). TODO for Koushik.
