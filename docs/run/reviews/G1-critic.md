# G1 Critic review (CR-G1)

Reviewed 2026-12-03 on `origin/main` 073fe06. Scope: five specs (`.kiro/specs/*`), `docs/clinical/`, `docs/run/OFFICIAL-SOURCES.md`, against the steering. Light review: sampled and grepped, did not read every line. Read-only; no spec edited.

## G1 checklist (build-system)

| Check | Result | Evidence |
|---|---|---|
| Each design has properties mapped to requirement ids | PASS | Every `| P-` row in all five designs names an `R<n>`: skeleton 21, WH 15, DV 17, CG 12, RD 15 (0 without a requirement id). Test file named per row (e.g. `vigil-skeleton/design.md:641`). |
| Each tasks.md has P0/P1/P2, deps, requirement links | PASS with 4 gaps | 5/5 specs tagged. Missing `Req:` on `vigil-skeleton/tasks.md:14` (SK-06), `:15` (SK-07), `:16` (SK-08), `:85` (SK-83). SK-06 and SK-07 cite "tech steering", which is acceptable; SK-08 and SK-83 need an R id. |
| Review logs present | PASS | `Kiro review log` in every `requirements.md` (e.g. `dengue-vigil/requirements.md:326-339`, `witching-hour/requirements.md:234-238`, `clinical-guardrails/requirements.md:217-237`). |
| Critic findings addressed | n/a | This is the first critic pass. |

## Clinical safety findings

1. **Unverified quotes degrade safely in the specs.** Q-017 (urine 4-6 h), Q-018, Q-020 (WHO defervescence, medicines to avoid), Q-021 (DGHS Bangla), Q-022 (16263), Q-023 (999), Q-024 (NHS coping) are all marked DISABLED with a fallback in `dengue-vigil/requirements.md:30-36`, `:127-128`, `:183`; `dengue-vigil/design.md:111`, `:179-186`; `witching-hour/design.md:66`, `:88-90`. Fallback copy is "Call your local emergency number", no digits. This matches `clinical-safety`.
2. **Vomiting rule uses the verified CDC wording (3 in 1 h, 4 in 6 h)** instead of the unverified "more than 3 a day" (`dengue-vigil/requirements.md:142`, review log `:327`). Correct choice. Earliest-bound rule is applied.
3. **Encoding damage in the quote data.** `docs/clinical/quotes.json` Q-007 reads "(�3 episodes ... �4 episodes ...)" and Q-010 reads "38�C". The same U+FFFD appears in `QUOTE-AUDIT.md`. A quote that contains a replacement character cannot be shown verbatim, and the CG substring check (`clinical-guardrails/requirements.md:59`) would compare against a corrupted string. Q-007 drives the vomiting alert, so this is on a P0 path. The `verified: true` flag is not trustworthy until the file is re-saved as UTF-8 with the real "≥" and "°".
4. **Warning-sign check has no enabled items at G1.** `dengue-vigil/requirements.md:37` keeps every item DISABLED until DV-02 delivers one quote per item. `quotes.json` Q-003 holds the list only as `list_items` under one action sentence. The minimal P0 set (build-system compression) is "warning-sign check, urine and vomiting alerts, Go to hospital now". With urine disabled and the check disabled, the minimal set is mostly empty unless the Clinical lane lands DV-02 first. This is the largest risk to G5.
5. **Bangla is all draft** (`requirements.md:34`, `:338`). Allowed by steering, but no human review is scheduled before G5. Koushik's review should be queued in RUN-STATE now.
6. **Disabled "reassurance" copy is guarded.** Grep found no "safe", "normal", "likely" use in a user-facing sense in requirements or design. `dengue-vigil/requirements.md:95` words the 24/48 h markers as "typical window (source), not a safe-after time". Good. WH forbids "Call 111" (`witching-hour/requirements.md:119`), which fits Q-011's UK-only caveat.
7. **Dose rules:** no dose, mg, mL, or preset in any app design except `witching-hour/design.md:41`, a bottle `amount` field (1-500, ml/oz). It is the caregiver's own feed number, not a medicine dose, but the copy lint ("mg", "mL") in `dengue-vigil/design.md:157` and the skeleton vocabulary check could flag "ml" in WH. Confirm the lint scopes by app.
8. **Source gap:** WHO PDFs, DGHS PDF, 999 and 16263 cannot be fetched with `web_fetch` (`QUOTE-AUDIT.md:17-27`). Q-023 is blocked by an expired site certificate, so 999 may never verify through this tool. Plan for the apps to ship with no emergency digits.
9. **Official Kiroween rules unread** (`docs/run/OFFICIAL-SOURCES.md`): video length, `.kiro` visibility, write-up fields, judging weights are unverified. Product assumes five equal criteria.

## Cross-spec consistency

- Skeleton owns `AppConfig` (`vigil-skeleton/design.md:60`, section 3.10) and `mountApp(config, root)`. WH (`witching-hour/design.md:7`, `:11`) and DV consume it the same way. No cross-import between apps is planned; import boundary lint is task WH-02.
- One open seam: `SK-REQ-1` (`witching-hour/design.md:180`) asks the skeleton for a `handoffExtras` hook. It must be added before the interface freeze (SK-08), or WH needs a workaround. Not yet confirmed in skeleton tasks.
- Core owns dose, ack, void, handoff types (tech decisions). Both apps reuse the guard; DV states it is "unchanged" (`dengue-vigil/design.md:127`). Consistent.

## Schedule feasibility

- Open tasks: skeleton 49, WH 33, DV 42, CG 24, RD 22 (170 total), all unticked. At 30-60 min each, the 49 skeleton tasks alone are about 25-50 dispatch-hours. G2 (10:00) needs SK-01..08 plus RD-05 and WH-01/DV-01 shells, about 6 h from now; feasible only with parallel lanes and SK-01 to SK-08 serialized first.
- G3 (16:00) needs all skeleton P0 (45 tasks) and the full-count property run. This is the tightest gate. Plan the compression rule (drop skeleton P2, file transfer fallback) as the default, not the fallback.
- Heavy: P0 count is high everywhere (CG 21, DV 39, RD 21, WH 28). Many are "P0" only by label. Host has about 3.3 GB free RAM, so parallel Playwright (Chromium and WebKit) plus Vitest at 1,000 cases will contend. Serialize e2e.

## Scores (1-5)

| Criterion | Score | Evidence and gap |
|---|---|---|
| Potential Impact | 4 | Real problem and audience, cited figures in `product.md`. Impact is limited if DV ships with urine, warning-sign items, and Bangla all disabled or draft (finding 4, 5). |
| Technological Implementation (incl. Kiro use) | 4 | Event-sourced core, reference-model and order-independence properties (`vigil-skeleton/design.md:641`), clinical-guardrails spec with hooks, review logs. No evidence has been generated yet (no hook catch, no counterexample); keep it honest. Schedule risk and encoding bug lower it. |
| Design | 3 | Distinct identities are specified (`design-language` steering, DV `requirements.md:254`), but nothing is built or screenshot-checked yet. Score is from intent only. |
| Innovation | 4 | "Fever breaks, watch begins" plus a provable cited-rule skeleton is distinctive. Safe degradation of disabled rules is a differentiator if the demo shows it. |
| Presentation | 3 | RD spec is thorough, but the official rules are unread (finding 9), and the 30-second README test depends on the apps working. |

## Ranked fixes (score gained per hour)

| # | Fix | Type | Cost | Why |
|---|---|---|---|---|
| 1 | Re-save `quotes.json` and `QUOTE-AUDIT.md` as UTF-8 with the real "≥" and "°" in Q-007 and Q-010; re-verify those two against the live pages; add a CG test that rejects U+FFFD in any quote. | BLOCKER | 0.5 h | Vomiting alert and fever rule quote text is corrupt now (finding 3). |
| 2 | Run DV-02 first: split Q-003 into one verified quote per warning-sign item (or confirm the list-level quote is allowed to back each item), so the warning-sign check can be enabled. | BLOCKER (for G5 minimal set) | 1 h | Without it the minimal P0 set has no warning-sign check (finding 4). |
| 3 | Decide and log how SK-01..SK-08 are serialized and what is cut at G2; make "drop skeleton P2 and use file transfer" the default plan. | BLOCKER (G3) | 0.5 h | G3 is the tightest gate (schedule section). |
| 4 | Add `Req:` ids to SK-08 and SK-83; confirm `handoffExtras` (SK-REQ-1) is in the skeleton interface before SK-08. | BLOCKER (small) | 0.25 h | Interface freeze would otherwise exclude a hook WH needs. |
| 5 | Get the three Kiroween Devpost pages read through a normal browser or the installed Crew browser; update `OFFICIAL-SOURCES.md`. | NICE (high value) | 0.5 h | Unknown video, `.kiro` and write-up rules affect Presentation. |
| 6 | Queue Bangla draft review and PDF verification (WHO, DGHS 16263/999) as explicit "Reviews for Koushik" in RUN-STATE. | NICE | 0.25 h | No human step is scheduled before G5. |
| 7 | Confirm copy lint and vocabulary check scope: WH `ml/oz` bottle field must not trip the DV "mL" lint. | NICE | 0.25 h | Avoids a false red at the merge gate. |
| 8 | Add a resource note: serialize Playwright and full property runs on this host. | NICE | 0.1 h | RAM is about 3.3 GB free. |

Not checked: full text of design sections 3-9 of the skeleton, release-and-demo requirements in detail, and whether every quote id used in specs exists in `quotes.json`.
