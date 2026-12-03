# QA-DV-G5: Dengue Vigil human-style QA

Build: origin/main 51c3a70, local build, headless Chromium, Bangla locale, 390x844 and 360x640. Throwaway scripts, not committed.

## Covered
First run and notice; setup (child and adult, days ago); illness-day timeline (day 2 for "1 day ago", correct); urine and vomit counters; 3 vomits in 1 hour raises an urgent alert and a Go-now reason; warning-sign check list with source tags and DRAFT flags; fever-breaks flow (confirm yes/no, 48 h watch opens, Q-005 quote shown verbatim in English with a labelled Bangla DRAFT); clinic card (Bangla and English side by side, recorded facts only, DRAFT notice); Go to hospital now sheet (999 and 16263 shown, with source names); add a second person (switcher tabs show per-person alert level); Bangla to English switch; offline reload (works); network (no third-party requests: FOREIGN = []); no horizontal scroll at 360x640; no page errors.

## Findings
| # | Sev | Finding | Status |
|---|---|---|---|
| 1 | P0 | Four official Bangla warning signs (abdominal pain, persistent vomiting, mucosal bleeding, lethargy/restlessness), the Bangla DRAFT tag, and the 999 and 16263 labels in `bn.ts` were literal `?????`. The user saw question marks in the sign list, the draft tag and the Go-now sheet. | Fixed in `apps/dengue-vigil/src/i18n/bn.ts`. Official four use the verbatim IEDCR list text (re-read from the live IEDCR page today). The draft tag and two line labels are my draft Bangla: needs Koushik review. |
| 2 | P0 | Same corruption in `citations.ts` quotes Q-B01, Q-B02, Q-B04, Q-B05 (test compared two `?` strings and passed). | Fixed in `citations.ts` (generated file patched by hand). **Not fixed at source:** `docs/clinical/quotes.json` still has `?` for these and for Q-022, Q-023 quotes and locators, and all Q-B locators (Clinical lane, re-save as UTF-8). Re-running `gen-citations.mjs` will undo the patch until then. |
| 3 | P1 | Tap targets 20-23 px tall: 999 and 16263 call links (the Go-now sheet), source links (S-017 and WHO links). | Fixed with app CSS, now 48 px or more. Core should own this: `skeleton/ui/AppShell.tsx` line 51 (tel link) and `skeleton/ui/Alerts.tsx` line 94. |
| 3b | P1 | The pinned "Go to hospital now" bar (sticky) covered whatever sign buttons scrolled under it; axe `target-size` (serious) in CI after the Bangla fix changed row heights. Main passed only because rows happened to line up. | Fixed in `appCss.ts`: the shell scrolls above a fixed bar (uses core's `--vk-bar-h`), so no control sits under the bar. DV e2e 29/29 locally. |
| 4 | P2 | Source link text is the raw id "S-017" on the four official signs, not a readable name. | Not fixed. |
| 5 | P2 | The first person's tab name is "নজরদারি" (the word for "watch"), also the page title, and stays Bangla after switching to English. Confusing with several family members. | Not fixed. Needs a default name or numbering. |
| 6 | P2 | The offline notice and its "ঠিক আছে" button (110x50) show on every screen after first load. "ঠিক আছে" literally reads as "it is fine"; a neutral word is safer. | Not fixed. |
| 7 | P2 | Secondary buttons are 48-50 px (blood-vomit, temperature, "Why am I seeing this", Got it). Meets the 48 px rule, below the 56 px primary rule. | Accepted. |
| 8 | Info | Reassurance wording scan of Bangla and English screens, quotes and clinic card: none found. Fever-breaks text says it does not mean recovery. | Pass |

## Not covered
Urine gap alert and the 24 h/48 h watch markers over real elapsed time (need clock control; unit and e2e tests exist), medicine guard screens, handoff and transfer, undo of a wrong log, contrast measurement, WebKit.

## Checks run
`vitest run apps/dengue-vigil` 25/25; `check:citations` ok; `check:copy` ok; `typecheck` ok; dengue build ok; `playwright test --project=dengue-vigil` 29/29 (a11y included). Full suites not run (memory).
