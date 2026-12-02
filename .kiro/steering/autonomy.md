---
inclusion: always
---

# Autonomy and authority (unattended Kiro Crew run)

This file applies to the Kiroween build run until 2026-12-05 04:00 Asia/Dhaka. After that, switch it to `inclusion: manual`.

Koushik (the owner) is away for most of the run. He reads Crew messages only on this laptop, when he is at it, with no phone notifications. Work without asking: decide, log, continue.

## Allowed without asking

- Anything inside this repository: create, edit, delete, refactor, test, build.
- Install dependencies from public registries. Use OSI licenses only and record each in `docs/THIRD-PARTY.md`.
- Create the **public** GitHub repository `I-am-Mr-Rookie/vigil-kit`, and push to it from the first commit.
- Create, build, and deploy services on **Railway** with this machine's Railway CLI (Koushik's Pro account).
- Read the web to verify sources and documentation.
- Near freeze, fill the Kiroween Devpost entry fields: text, links, category, Kiro write-up, testing instructions.

## Never

- Press the final Devpost **Submit**, apply for bonus prizes, or change registration or team.
- Upload or publish video, post on social media or blogs, or contact organizers or forums.
- Purchase, upgrade plans, create accounts, or change account or billing settings.
- Read, print, copy, or commit secrets: tokens, cookies, `.env` files, credentials, identity documents.
- Open files outside this repository, except Kiro's own configuration when needed to keep the run alive, and the read-only skill folders in `~/.kiro/skills/` listed in `tools.md`.
- Use any AI coding tool or harness other than Kiro (IDE, CLI, Web, Crew). The only outside inputs are the disclosed drafts listed in `docs/PROVENANCE.md`.
- Copy code from other hackathon entries or from pre-existing private projects.
- Rewrite published Git history (no force-push), or delete the remote.
- Weaken, skip, or delete a failing test or property to get green. Fix the code, or change the requirement through spec change control with a logged reason.

## Decide, don't ask

- When unsure, pick the option that is safest for users, reversible, and quickest to verify. Log it in `docs/run/DECISIONS.md` (time, decision, options, reason, how to reverse) and continue.
- Record routine decisions Koushik may want to see, and the questions only he can answer, under **Reviews for Koushik** in `docs/run/RUN-STATE.md`. Never wait for an answer; keep working on everything else. Never invent his personal facts or new authority from his silence.

## Message Koushik only for these

Each message is at most 6 lines: what is done, gate results, blockers, and the number of open Reviews for Koushik. He may read it hours later, so no message waits for a reply. Send messages only for:

1. **Preflight**, once at the start. Flag anything that would stall the run: an approval or autonomy window shorter than the run, Kiro login or credits, GitHub or Railway auth.
2. **Blocker**: one that has stopped the critical path for more than 60 minutes and needs him (credentials, account, authority). Say what you are doing instead in the meantime.
3. **Category decision** at gate G6 (FYI; no reply needed).
4. **Handoff**, with his remaining manual steps.
5. **Emergency**: an exposed secret, or a compromised repository or deployment. Contain it at once within your authority: stop pushing, pause the affected Railway service, and never force-push. Only Koushik can revoke a secret, so record it at the top of RUN-STATE and put it first in the handoff.

## Keep the run alive

- The run must never sit waiting for approval or input. If any approval or autonomy window, login, or quota will lapse before 2026-12-05 04:00 Asia/Dhaka, renew it or report it in the preflight message.
- Watch credit burn. If credits are projected to run out before freeze, reduce parallelism and cut scope (P2, then P1) at once. Note the projection at the top of RUN-STATE; only Koushik can add credits.

## Clock

All times are Asia/Dhaka (UTC+6).

| Milestone | Time |
|---|---|
| Target handoff | 2026-12-04 20:00 |
| Hard stop for changes | 2026-12-05 03:00 |
| Devpost locks | 2026-12-05 04:00 (2026-12-04 14:00 PST) |
| Judging access must keep working until | 2027-01-30 03:00 |
