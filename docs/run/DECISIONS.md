# Decisions (append-only)

time (Asia/Dhaka) | decision | options | reason | how to reverse

2026-12-03 03:22 | Use `git init` inside `vigil-kit/` as its own repo. | Reuse the parent repo at `C:\Users\HP\Documents\Hackathon` (found as git root, unrelated history). | Brief says init here; parent holds other projects. | Delete `vigil-kit/.git` and the GitHub repo (needs Koushik).
2026-12-03 03:22 | Commit identity `I-am-Mr-Rookie <234005366+I-am-Mr-Rookie@users.noreply.github.com>` via `-c`, no git config change. | Global config. | Autonomy rule: never modify git config. | n/a
2026-12-03 03:23 | Official Devpost pages returned HTTP 403 to all fetch routes; recorded as UNVERIFIED in `docs/run/OFFICIAL-SOURCES.md`, used search snippets only. No difference vs steering found in the verified part. | Wait for a browser; guess rules. | Never invent rules. | Re-fetch once the Crew browser is installed or Koushik pastes the pages.
2026-12-03 03:23 | Autonomy window OK: `agent.yolo_duration = until_shutdown` (set 03:10). | n/a | Covers run to 2026-12-05 04:00 as long as the laptop stays on. | n/a

2026-12-03 05:10 | Devpost rules re-read via exa (OR-01); 15 differences or additions vs steering listed in OFFICIAL-SOURCES.md. Key: video public on YouTube and under 3 minutes; no app redeploy after 2026-12-05 04:00; bonus categories left blank (autonomy); write-up must answer custom agents, powers, IDE/CLI/Web/Crew prompts. Steering itself needs no edit. | Edit steering now (not my lane). | Rules are official; release lane applies them. | Revert OFFICIAL-SOURCES.md.
