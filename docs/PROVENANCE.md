# Provenance

Vigil Kit was built with Kiro for Kiroween 2026. This file lists everything prepared outside Kiro before the Kiro run started, so anyone can see exactly where Kiro's work begins.

## Prepared outside Kiro, before the first commit

| Item | Where | Prepared by | When (Asia/Dhaka) | What Kiro did with it |
|---|---|---|---|---|
| Idea selection: Vigil Kit, with Witching Hour and Dengue Vigil | Not in this repo | Koushik, with a research assistant (the omp agent running Anthropic's Claude Opus 5.5) | 2026-12-02 to 2026-12-03 | Basis of the product steering |
| Draft requirements for five specs | `.kiro/specs/*/requirements.md`, first commit | The same assistant, under Koushik's direction | 2026-12-03 | Kiro analyzes and refines them, logs each change in the spec's "Kiro review log", and generates every `design.md` and `tasks.md` |
| Draft steering, eight files | `.kiro/steering/*.md`, first commit | The same assistant | 2026-12-03 | Kiro follows and maintains them, and records its stack decisions in `tech.md` |
| Run kickstart prompt | Kept outside this repo | The same assistant | 2026-12-03 | Pasted into Kiro Crew to start the run |

No code, tests, or assets were prepared outside Kiro. The UI v2 mockup images under `docs/design/ui-v2/` are design references, not app assets. Nothing from them ships in a build.

## Built in Kiro

Everything after the first commit was built in Kiro: designs, task plans, code, tests, hooks, agents, documentation, deployments, and the demo kit. The Git history shows the drafts exactly as they were and every change since.

## Basis

- At [43:42 in the Kiroween build session](https://www.youtube.com/watch?v=2S7zbeMdnW4&t=2622s), Kiro's Brian Beach distinguished outside ideation and draft requirements from Kiro doing the technical build.
- The [Devpost manager's replies](https://kiroween.devpost.com/forum_topics/45975-clarification-is-ai-assisted-code-from-tools-other-than-kiro-allowed-if-disclosed) say that work done through another AI coding assistant or harness does not count as Kiro use.

## Later additions

Append any further outside input here, with its date and scope. Koushik's voiceover for the demo video is recorded outside this repository.

| Item | Where | Prepared by | When (Asia/Dhaka) | What Kiro does with it |
|---|---|---|---|---|
| Tools steering, added mid-run at Koushik's request | `.kiro/steering/tools.md`, plus one exception line in `.kiro/steering/autonomy.md` | The omp agent (Anthropic Claude Opus 5.5), under Koushik's direction | 2026-12-03, about 05:00 | Follows it as steering when choosing MCP servers and skills |
| Tool setup on the build laptop, outside this repo | MCP servers `context7`, `exa`, `playwright` in Kiro Crew's registry; `mobbin` in Kiro's user MCP settings, signed in by Koushik | Koushik, with the same assistant | 2026-12-03 | Uses them as data and reference tools. None of them writes code |
| UI v2 design mockups, motion filmstrips and spec | `docs/design/ui-v2/` (29 screen PNGs, 8 motion filmstrips, `DESIGN-SPEC.md`, `MOTION-RESEARCH.md`) | Direction chosen by Koushik from his own Mobbin research. Mockups, filmstrips and spec drafted by Claude (Anthropic, Claude Opus 5.5 in Claude Code) at his request | 2026-12-03 | Uses them as the visual and written target for UI v2. Kiro writes all code, icons, characters and motion itself. No mockup file ships in a build |
| UI v2 task prompts | Not in this repo. Each Kiro CLI run's task text is summarized in `docs/kiro/devlog.md` | Claude (Anthropic, Claude Opus 5.5 in Claude Code), as orchestrator at Koushik's request. It writes one task per Kiro CLI run and reviews the result against the design | 2026-12-03 onward | Follows each task as instructions. Kiro does all the work: code, tests, docs, commits, PRs and deploys |
| 2026-12-03: `docs/design/ui-v2/DV-REVISION.md`, the `dv-*.png` screens and `docs/design/ui-v2/assets/dv/*.svg` were drawn outside Kiro by Claude (Anthropic) at Koushik's request and approved by him. The layout direction came from looking at a published third-party app; nothing was copied from it. Kiro wrote all code. | `docs/design/ui-v2/` | Claude (Anthropic) | 2026-12-03 | Kiro builds the code from them |

### Third-party skills available to Kiro

Read-only instruction files in `~/.kiro/skills/` on the build laptop, not copied into this repo. Kiro reads them as guidance and writes its own code. It does not run their scripts.

| Skills | Source | License |
|---|---|---|
| `accessibility`, `bengali-nlp`, `browser-qa`, `coding-standards`, `e2e-testing`, `frontend-patterns`, `react-patterns`, `search-first`, `security-review`, `tdd-workflow`, `verification-loop` | [everything-claude-code](https://github.com/affaan-m/everything-claude-code), Kiro bundle and skills folder, commit 4adeee6 | MIT |
| `systematic-debugging`, `test-driven-development`, `verification-before-completion`, `requesting-code-review`, `receiving-code-review` | [Superpowers](https://github.com/obra/superpowers) plugin 7.0.1, by Jesse Vincent | MIT |
| `ponytail`, `ponytail-review`, `ponytail-audit` | [ponytail](https://github.com/DietrichGebert/ponytail) plugin 5.2.0 | MIT |
| `frontend-design` | Anthropic skills | Apache 2.0 (bundled `LICENSE.txt`) |
| `playwright` | OpenAI Codex skills | Apache 2.0 (bundled `LICENSE.txt`) |
| `web-design-guidelines` | Vercel's web interface guidelines skill | As published by Vercel |
| `design-taste-frontend` | Third-party "taste-skill", installed earlier by Koushik; upstream commit not recorded locally | As published by its author |
| `myfront`, `stress-test-and-patch` | Koushik's own skills | Koushik's |
| 2026-12-04 | `.kiro/agents/vk-*.json`, `.kiro/hooks/vk-*.json` and `.kiro/settings/mcp.json` were drafted by Claude (Anthropic) at Koushik's request. Kiro ran the agents and edited steering and docs. |
| 2026-12-04 | `docs/devpost/kiro-writeup.md` drafted by Claude (Anthropic) at Koushik's request from repo evidence; Kiro checked every link and number. |
| 2026-12-04 | `docs/design/ui-v2/WH-REVISION.md`, `docs/design/ui-v2/mock/wh-app.html`, the `wh-*.png` references and `assets/wh/*.svg` were prepared outside Kiro in a design session at Koushik's request. The direction came from looking at a published app's screens (third-party, visual reference only, not copied). Every drawing, value and file was made for Vigil Kit. No third-party art is in the repo. Kiro built the app from them (task UI2-WH1). |

| 2026-12-04 | `docs/design/ui-v2/mock/` is the approved design prototype, made by Claude (Anthropic) for Koushik; Kiro built the app from it. |
| 2026-12-04 | From 19:00 Dhaka, Koushik had Claude (Anthropic) make the remaining fixes, merges and deploys. Each change is a devlog line marked Claude in `docs/kiro/devlog.md`, a line in the `.kiro/specs/ui-v2` review logs that says Claude, not Kiro, and a commit co-authored by Claude. The first: the Witching Hour first-run Get help now position and the DV-S7 test clock (PR #76). |
| 2026-12-04 | Four log lines in `docs/run/RUN-STATE.md`, `docs/run/DECISIONS.md` (two rows) and `docs/run/runs/SCRIBE-3.md` named only the model ("ran on Claude Opus 5.5") with no Kiro anchor in the sentence, which could read as a non-Kiro harness. Factory Droid reworded them at Koushik's request to "in Kiro Crew on the Claude Opus 5.5 model". No fact changed; no other line touched. |
| 2026-12-04 | Tidy-up pass by Factory Droid at Koushik's request: removed personal and machine details (Kiro credit balance and shortage notes, laptop and memory state, one local filesystem path) from the run docs, removed 56 accidentally duplicated rows from `docs/run/DECISIONS.md`, and repaired its two corrupted rows. No provenance fact, decision or timestamp was removed. |
| 2026-12-04 | From 21:48 Dhaka, the final session ran in Kiro IDE. Kiro refreshed the live screenshots and README, and added a `Co-authored-by: Kiro` line to the messages of the commits made in Kiro. It left out the 14 commits that were not: the input drafts, the license, the 6 Claude commits and the 4 merges of their PRs (#76 to #79), and the 2 Factory Droid commits. Only messages changed; trees, authors and dates did not. The earlier history is kept on `backup/pre-kiro-rewrite-675ffa1`. Record: `docs/run/stress-test/2026-12-04-kiro-ide.md`. |
