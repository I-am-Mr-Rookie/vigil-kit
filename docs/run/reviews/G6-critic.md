# G6 critic review: category decision

Reviewer: critic (read-only). Base: origin/main 2fc426b (CI success on that commit, `gh run list`). Date: 2026-12-03 ~11:30 (Asia/Dhaka). Live apps checked with headless Playwright at 390x844 and 1280x800. Nothing was submitted or changed in the apps.

## Verdict

**Skeleton Crew.** Both apps are live, the two-folder rule is met, and the skeleton is real. The weak points are Presentation and the first 30 seconds of Dengue Vigil for a non-Bangla reader. Both are fixable before G7.

## 1. Official rules vs steering

Source: https://kiroween.devpost.com/rules, fetched with exa `web_fetch_exa` today, matching `docs/run/OFFICIAL-SOURCES.md`.

- Skeleton Crew text: build a skeleton template "lean enough to be clear but flexible enough to support various use cases", shown with "two distinct applications from your foundation". Two separate app folders: met (`/apps/witching-hour`, `/apps/dengue-vigil`).
- Submission closes 2026-12-04 2:00 pm PT = **2026-12-05 04:00 Dhaka**. Steering hard stop is 03:00. Consistent.
- Video: under 3 minutes, public on YouTube, shows the app on its device. Not done (`docs/devpost/category.md`: "TODO for Koushik").
- "Insufficient use of Kiro" can disqualify. Judges may judge on text, images and video alone.
- Steering differences (all already listed in OFFICIAL-SOURCES.md, none new): steering names no video host (YouTube required); Kiro write-up prompts ask about custom agents, powers, IDE/CLI/Web/Crew comparison (not covered by `kiro-evidence.md`; the write-up must say "not used"); "variety of Kiro tools" and "experimentation" are scored, steering says "depth, value, strategy". No conflict that blocks us.
- Date rule: "Do not edit your repo ... after" the deadline. Matches build-system hard stop.

## 2. Scores (1 to 10)

| Criterion | Score | Evidence |
|---|---|---|
| Potential Impact | 7 | Real problem with sourced numbers (README "Why this matters", Q-042 Pediatrics 2014; DGHS 81%/74%). Bangladesh dengue app is specific and useful. Held back: no user evidence, and the English-reading judge cannot see the Dengue value on first screen (see 3). |
| Technological Implementation | 7 | 5 specs with review logs and properties mapped to requirements (`docs/run/reviews/G1-critic.md`). 186/186 tests at 1,000 cases and 55/55 e2e live (`docs/run/runs/RD-FG1.md`). One real property catch (`docs/run/runs/WH-BINS.md`). 49/49 quotes verified (`docs/clinical/QUOTE-AUDIT.md`). Held back: hooks never caught anything (`docs/kiro/evidence-map.md` row 5 says so honestly); no custom agents, no powers, no IDE/CLI comparison; `docs/kiro/screens/` does not exist; credits and models unrecorded. Variety and experimentation score low. |
| Design | 7 | Witching Hour: ghost timer, ember palette, 6 one-tap buttons, desktop side panel (screenshot checked). Dengue Vigil: ink/indigo + bone, hourglass, red only for hospital. Palettes clearly differ. Held back: DV nav is 556 px wide in a 390 px bar and clips "হস্তান্তর" (checked by `scrollWidth`); DV desktop shows grey bars with no context panel (design-language.md asks for context); DV home leaves a large empty gap on first screen. |
| Innovation | 6 | Skeleton + cited-rule engine + "Why am I seeing this?" quotes + Dose_Guard property tests is a fresh angle. The fever-breaks watch is a good motif. Not novel in the "spooky" sense: the ghost is the only strong spooky element, and Dengue Vigil has almost none (hourglass only). |
| Presentation | 5 | README is strong (one-line pitch, table, screenshots, safety model). Missing: demo video, demo script and shot list (`docs/demo/` holds only `LIVE-URLS.md` and `screens/`), Kiro screenshots, Devpost fields filled, hook-fires evidence. Devpost drafts still say DRAFT. |
| **Total** | **32/50** | |

## 3. First-time judge test (30 seconds)

- **README**: pitch, audience, and both live links are in the first 10 lines. Pass.
- **Witching Hour live**: first screen lists what it does and does not do, with "If in doubt, seek care now" and "Get help now". Home shows ghost, "Nothing yet", and one-tap buttons. A "Demo night for judges" link is present. Pass. At 1280x800 a side panel explains the app. Pass.
- **Dengue Vigil live**: **fails for an English reader.** First run is all Bangla (`<html lang="bn">`). No language control is visible: the toggle exists only in Settings (`skeleton/ui/App.tsx:164`), and Settings sits off-screen in a horizontally scrolling tab bar. A judge who cannot read Bangla sees no way to English. The README screenshot is English, so the live app and the README disagree. The Bangla itself renders correctly (no "?" corruption; screenshots checked).
- **Two-app distinction**: obvious at a glance. Near-black ember vs bone/indigo, serif vs sans, ghost vs hourglass.
- **Skeleton story**: provable. `skeleton/api-surface.snap.txt` is the frozen public surface (180 lines, one `AppConfig` seam). Apps import `@vigil/core` only (grep for `skeleton/` in apps found only an e2e test that loads both). Sizes without tests: skeleton about 3,600 lines, Witching Hour about 1,670, Dengue Vigil about 1,960. `npm run check:skeleton` enforces no app words or numbers in `/skeleton`. This is the best-evidenced claim in the entry. Gap: no single page shows "one core, two apps" (a diagram or side-by-side table in README would take minutes).

## 4. Clinical-safety audit

Scanned `apps/*/src`, `skeleton/ui`, `skeleton/src`, README, `docs/devpost` for: safe, normal, fine, likely, diagnos, mg, mL, "give N", "no need".

- Reassurance words: none in app copy. `apps/dengue-vigil/src/i18n/en.ts:106` says "48 hours since the fever came down. Keep watching." Good. `en.ts:54` quotes WHO "does not mean the person is necessarily recovering". Good.
- Dose amounts: none given. Caregiver enters interval and max from the label (`apps/witching-hour/src/copy/en.ts:71` "From your prescription/label"). One note: bottle volume uses `ml` (`apps/witching-hour/src/data/eventTypes.ts:22`, `scenario.ts:32` 90 ml). That is a feed amount the caregiver observed, not a dose. Acceptable, but a copy-lint exception should be documented.
- **Override of the guard**: `copy/en.ts:74` "Log it anyway". The README says the guard "blocks" a second dose. In practice a tired caregiver can override with a reason. State this plainly in README and Devpost ("blocks, with a logged override"). Otherwise the claim overstates.
- Diagnosis language: none found.
- Clinical numbers: all sit in `apps/dengue-vigil/src/data/constants.ts` with quote ids (Q-007 vomit 3 in 1 h / 4 in 6 h, Q-006 days 3 to 7, Q-017 urine 4 h earliest bound of 4-6). Rules in `data/rules.ts:42-120` cite quotes; the blood rule is disabled (`rules.ts:111`). `check-quotes.mjs`: 49/49 verified per RUN-STATE. I did not re-fetch the live source pages; this review trusts CL-03 and CL-03b.
- Rule logic to check (not a violation): the urine rule (`rules.ts:97-106`) fires on time since the last logged urine. If no urine was ever logged, behaviour should be tested so a new watch does not alert at once, or so it does not stay silent. Ask QA.
- **Unflagged draft Bangla (finding)**: `apps/dengue-vigil/src/i18n/bn.ts:1` says every entry is a draft until Koushik reviews. The DRAFT tag shows only on quote blocks and sign items (`screens/screens.tsx:49,73`) and the side-by-side card (`screens.tsx:403`). The first-run text, watch card, nav labels and buttons are draft Bangla with no mark on screen (live screenshot). RUN-STATE item 3 says "Copy says DRAFT translation on Bangla blocks". The clinical-safety rule says Bangla that is not official must be "flagged draft". Fix: one persistent "Bangla draft, under review" line in Settings and first-run, or Koushik's review.
- 999 and 16263: shown only through Q-023 and as "advice only" (`en.ts:90-91`). Matches the steering.

## 5. Dengue Vigil English mode (live state)

`DV-LANG` is **not on main and not in RUNS.md** at 2fc426b. No open PRs (`gh pr list` returned `[]`). English exists in the catalog (`i18n/en.ts`) and the README screenshot `docs/demo/screens/live-dv-en-tab1-390x844.png` shows it, but the live default is Bangla and the toggle is buried. If DV-LANG lands later, re-check: first-run language choice visible, tab bar fits 390 px, English quotes for warning signs stay verbatim.

## 6. Category recommendation

**Skeleton Crew.** Reasons: (1) both apps are live and pass 55/55 e2e; (2) the skeleton boundary is enforced by a build check and a frozen API surface, which is the category's core test; (3) Costume Contest would drop Dengue Vigil, which carries the impact story, and Dengue's spooky design is weaker than Witching Hour's, so the fallback is not stronger on Design. Switch only if DV English access and the DV nav cannot be fixed before G7: then Witching Hour alone would present more cleanly.

## 7. Top fixes, ranked by score gained per hour

| # | Fix | Est. | Gain | Owner |
|---|---|---|---|---|
| 1 | DV first-run language picker (Bangla / English) shown on the first screen, plus visible toggle on Home header | 1 h | Impact +1, Presentation +1, Design +0.5 | Core + DV |
| 2 | Demo script and shot list (2:45, app working by 0:15, spec, hook, steering on screen), then Koushik records | 1 h (script) | Presentation +2 | Release |
| 3 | Kiro screenshots in `docs/kiro/screens/` (spec view, hook, test run, Crew lanes) | 0.5 h Koushik | Tech +0.5, Presentation +1 | Koushik |
| 4 | Persistent "Bangla draft" mark on all Bangla screens (or Koushik reviews strings) | 0.5 h | safety compliance | DV |
| 5 | DV tab bar: fit 6 tabs at 390 px or wrap; show label "হস্তান্তর" | 1 h | Design +0.5 | Core |
| 6 | README: one diagram "one core, two apps"; state the dose override honestly | 0.5 h | Presentation +0.5 | Release |
| 7 | DV desktop context panel like WH | 1 h | Design +0.5 | DV |
| 8 | Use a real Kiro feature once on purpose (hook that fires on a real change, or one custom agent) and log it; update write-up to say what was not used | 1 to 2 h | Tech +1 | Guardrails |

**Cut first if time runs short:** #7, then #5 (use a shorter label), then #8. Never cut #1, #4, or the demo video.

Skipped: did not re-fetch clinical source pages; did not run a screen reader or axe; did not test offline mode or the Transfer flow; no WebKit pass.
