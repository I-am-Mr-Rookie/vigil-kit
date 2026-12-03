# Decisions (append-only)

time (Asia/Dhaka) | decision | options | reason | how to reverse

2026-12-03 03:22 | Use `git init` inside `vigil-kit/` as its own repo. | Reuse the parent repo at `C:\Users\HP\Documents\Hackathon` (found as git root, unrelated history). | Brief says init here; parent holds other projects. | Delete `vigil-kit/.git` and the GitHub repo (needs Koushik).
2026-12-03 03:22 | Commit identity `I-am-Mr-Rookie <234005366+I-am-Mr-Rookie@users.noreply.github.com>` via `-c`, no git config change. | Global config. | Autonomy rule: never modify git config. | n/a
2026-12-03 03:23 | Official Devpost pages returned HTTP 403 to all fetch routes; recorded as UNVERIFIED in `docs/run/OFFICIAL-SOURCES.md`, used search snippets only. No difference vs steering found in the verified part. | Wait for a browser; guess rules. | Never invent rules. | Re-fetch once the Crew browser is installed or Koushik pastes the pages.
2026-12-03 03:23 | Autonomy window OK: `agent.yolo_duration = until_shutdown` (set 03:10). | n/a | Covers run to 2026-12-05 04:00 as long as the laptop stays on. | n/a

2026-12-03 05:10 | Devpost rules re-read via exa (OR-01); 15 differences or additions vs steering listed in OFFICIAL-SOURCES.md. Key: video public on YouTube and under 3 minutes; no app redeploy after 2026-12-05 04:00; bonus categories left blank (autonomy); write-up must answer custom agents, powers, IDE/CLI/Web/Crew prompts. Steering itself needs no edit. | Edit steering now (not my lane). | Rules are official; release lane applies them. | Revert OFFICIAL-SOURCES.md.

2026-12-03 07:10 | Merge PRs one at a time (serial) after several PRs conflicted in `docs/kiro/devlog.md` and the api snapshot; resolve by keeping both devlog sides. | Parallel merges, rebase. | Fewer red mains (PR #15 fixed one). | Allow parallel merges once devlog is one file per lane.
2026-12-03 07:10 | `mountApp` boot lives in core (SK-F). Both apps found the stub a placeholder (WH-B, DV-B); WH dropped its own boot. | Each app boots itself. | One boot, one shell, no duplicate alerts or undo bars. | Revert PR #26 and restore app boots.
2026-12-03 07:10 | G1 critic fixes accepted (G1-FIX, PR #9): R16 extension hooks, Req ids on tasks, baseline compression plan, per-app copy lint. | Defer to G2. | Critic ranked them by score per hour. | Revert PR #9.
2026-12-03 07:10 | Dengue Vigil Bangla warnings use the official IEDCR list (Q-B01..B07), kept separate from WHO English items, paired by meaning, all DRAFT. | Translate WHO items ourselves. | Official Bangla wording preferred (clinical-safety). | Remove Q-B records; fall back to flagged draft translation.
2026-12-03 07:10 | 999 shown only via verified Q-023 (bangladesh.gov.bd page); 16263 shown as advice line; 999.gov.bd not used (TLS fails, not bypassed). | Show 999 unverified; skip numbers. | Clinical-safety: numbers need verified official source. | Set Q-023 unverified; app falls back to 'Call your local emergency number'.
2026-12-03 07:10 | Live deploys go by `railway up` from CLI via `scripts/deploy.mjs`; no GitHub-connected deploy. | Git-connected deploy. | Matches local-CLI-only rule and tech.md decision. | Connect repo in Railway (needs Koushik).
