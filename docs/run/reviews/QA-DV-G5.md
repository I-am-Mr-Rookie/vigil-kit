# QA-DV-G5: Dengue Vigil human-style QA (PARTIAL, paused for low memory)

Build: origin/main 51c3a70, local build, headless Chromium 390x844, Bangla locale. Scripts were throwaway and are not committed.

## Covered so far
First run, Start, setup (child, days ago), illness-day timeline (day 2 correct for "1 day ago"), home counters, Go to hospital now sheet, no third-party requests (FOREIGN = []), no horizontal scroll, no page errors.

## Findings
| # | Sev | Finding | Fixed |
|---|---|---|---|
| 1 | P1 | Offline notice button "OK" (Bangla) is 110x50 px, under 56 px. | No |
| 2 | P1 | Home buttons "vomit with blood" and "temperature" are 175x50 px, under 56 px (primary rule). | No |
| 3 | P1 | Go-now sheet phone links: "999" is 28x23 px and "16263" is 47x23 px. Tap targets far too small for the most urgent action. Link text is also the English source name. | No |
| 4 | P1 | Go-now phone list in Bangla UI shows "?????" in text of the label lines (Bangla label rendered as question marks, possibly my console encoding; recheck in screenshot). | No, to verify |
| 5 | P2 | Offline notice and its OK button stay on every screen after first load and push content. | No |
| 6 | P2 | After logging, the Undo bar (10 s) is present and works as a button; not yet tested for correctness. | n/a |

## Not yet covered
Urine/vomit alert thresholds, fever-breaks 48 h watch (clock jumps), warning-sign check and quote display with source and Bangla draft flags, clinic card, multi-person switcher, English switch, offline reload, 360x640, contrast, reassurance wording scan.

Status: no P0 found so far. No code changed.
