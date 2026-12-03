# Motion research from Mobbin videos (2026-12-03)

Timings come from sampling each flow's screen recording frame by frame in Chrome (`mobbin.com/flows/<id>?tab=video`). Times are seconds into the recording.

The **Measured** column says how each timing was found:
- **measured**: read from dense samples 200 to 400 ms apart, accurate to about 100 to 200 ms.
- **estimated**: read from sparse samples about 2 s apart, or from stills. Treat it as a starting value, not an observation.

Not sampled: Open's check-in (flow `3f9fa975-f471-40c8-8162-b7bdc63e436d`) and How We Feel onboarding. The Open morph is described from stills only.

## Patterns, and the reference behind each

| # | Pattern | Seen in | Measured | Use in Vigil Kit |
|---|---|---|---|---|
| M1 | **Horizontal push between steps.** The new screen slides in from the right and the old one leaves to the left. The fixed chrome (progress bar, next button, close X) stays put. | BitePal questionnaire 80476d01 (3.6 to 3.9 s); stoic. check-in ae285706 (4.6 to 5.3 s) | measured: 300 to 400 ms | Warning-sign check, one question per step. The dock and urgent pill never move. |
| M2 | **Breather screen after a step.** The character appears first. The sentence then reveals word by word, fading in. | stoic. ae285706 (15.4 to 17.8 s) | measured: character at 0 ms; words start at about 600 ms, about 120 ms per word | Check done (DV), feed logged (WH). Bati or the ghost, plus one short line. |
| M3 | **Staggered icon pop around the character.** Three round badges scale in one after another. | stoic. ae285706 (37.4 to 39.6 s) | measured: about 600 ms apart; each grows 0 to 1 in about 300 ms (the overshoot is estimated) | Check done: the three category icons that were logged pop around Bati. |
| M4 | **Selection fill.** A tapped tile or row fills with the accent color (stoic. black, Ahead purple outline), then auto-advances. | stoic. (31 to 35 s); Ahead 57e41d19 (88 to 90 s) | estimated: fill in about 150 ms; advance after about 700 ms | Yes, No, Not sure on each sign. |
| M5 | **Sheet over a modal.** A picker sheet rises from the bottom over a dimmed modal. Its rounded top is 28 px. The primary button sits at the bottom of the sheet. | Gentler Streak "Adding a workout" 30abfa6c (7 to 9 s, 13 to 17 s) | estimated: rise about 350 ms; the scrim fades over the same time | Temperature, urine, vomit and medicine sheets. |
| M6 | **Disabled-to-enabled primary button.** The button sits pale until the required fields are filled, then turns to full color. | Gentler Streak 30abfa6c (21.4 to 25.5 s) | estimated: about 200 ms | Sheet Save buttons. |
| M7 | **Scene shrinks into a header.** At the end of a session, the full-screen colored scene collapses upward into a short header while a light card rises from below. | Headspace 7d991d93 (15.6 to 16.4 s) | measured: about 800 ms | Opening the DV ring screen from the landing, and closing the check back to Today. |
| M8 | **Count-up and odometer roll.** A stat counts up from 0. The next stat swaps in by rolling the digits up from below. | Headspace 7d991d93 (16.4 to 17.2 s; 19.2 to 19.6 s) | measured: count-up about 800 ms; roll about 300 ms | The hours-since-fever number on first paint; the check-count stat. |
| M9 | **Fade-out, message, slide-down exit.** The cards fade out, a closing line fades in on the colored ground, then the whole modal slides down. | Headspace 7d991d93 (40.4 to 42.4 s) | measured: fade 500 ms, hold 600 ms, slide 400 ms | Closing the WH "night ends" summary. |
| M10 | **Ambient loop.** Background bands slowly undulate behind the player. | Headspace 7d991d93 (4 to 15 s) | estimated: about a 6 s cycle | Lantern flame flicker (DV) and candle flicker (WH), each about 4 s, slow and low-amplitude. |
| M11 | **Character as loader.** A small box shows only the mascot's eyes looking left, then right. | Ahead 57e41d19 (46.2 to 47.4 s) | measured: about 1.2 s per look cycle | Offline first-run load and the "Saving" state: Bati's eyes, or the ghost's eyes. |
| M12 | **Sequential progress bars.** "Analyzing" fills three bars one after another beside a bobbing mascot. | Ahead 57e41d19 (88 to 93 s) | measured: about 1 s per bar | Not used. It would fake work the app doesn't do. |
| M13 | **Hero collapses on scroll.** The check-in hero (question, ring, plus button) collapses upward as one unit while the stat pills dock at the top. | How We Feel 704aba28 | Tied to scroll, not to time | The DV Today ring collapses into a 56 px top bar as the user scrolls into the log. |
| M14 | **Persistent progress bar.** The progress bar keeps its place across pushes and grows with each step. | BitePal 80476d01 | Grows about 300 ms, in sync with M1 | The stitched check progress grows one stitch per answered sign. |
| M15 | **Undo toast with a countdown ring.** A dark pill shows an icon, a label and an accent "Undo". A ring around the icon drains for as long as Undo is available. | Toggl Track b5ffeb05, Amie 583eba8b (stills) | stills only: the ring is Amie's; Toggl shows a plain check | Log undo toast: the ring drains over 5 s. |
| M16 | **Mascot empty state.** The character in a relaxed pose, a bold headline, one sentence, and one primary action. | Gentler Streak dff4e5c4, Me+ 59717fd3, Yuka f10c9441 | Static, plus the M10 idle loop | The DV Log before the first entry; the WH night before the first event. |
| M17 | **Streak dots with today dashed.** Past days are filled, today is a dashed outline, future days are muted. | Me+ 59717fd3 | Static | The DV illness-day strip: past days solid, today dashed in kantha stitch. |
| M18 | **Dashed vertical timeline with checkpoint dots.** Done steps get a check, the current one a filled dot, later ones a hollow dot. | Headspace home ("Your essentials") | Static | The DV stitched timeline and the 24 h and 48 h markers. Very close to the kantha idea, which confirms the direction. |

## What none of the references do (keep it that way)

- No color change to mean "time passed". R14.3 forbids color change at 24 or 48 h, and the references never use one either; they use position and fill.
- No confetti and no celebration on a health action. The stoic. and Headspace completions stay calm. A dengue check is not a win.
- No fake progress (M12). Every animation shows something real.

## Easing, taken from the motion seen

- Push (M1) and sheet rise (M5): fast out, slow in, close to `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Pop (M3): a small overshoot, close to `cubic-bezier(0.34, 1.56, 0.64, 1)`.
- Fades: linear-ish, close to `cubic-bezier(0.4, 0, 0.2, 1)`.
