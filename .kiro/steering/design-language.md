---
inclusion: auto
name: design-language
description: Night-use visual and interaction rules for Vigil Kit's two apps. Use when creating or changing screens, components, themes, colors, typography, icons, motion, layout, screenshots, or demo visuals.
---

# Design language (outcomes, not implementations)

## Shared night-use rules (skeleton primitives)

- Design for a dark room at 3 a.m. and a tired thumb. Primary actions sit in the bottom 40% of a 360×640 screen. Primary touch targets are at least 56×56 CSS px; all others at least 48×48.
- Night themes use dim, warm, low-glare palettes: no pure white, no large bright fills, no full-screen flashes. Dengue Vigil may also have a light day theme, with no pure white (`#FFFFFF`) and no full-screen flash. Its default theme is Auto (DESIGN-SPEC section 3.4). Text still meets WCAG 2.2 AA contrast in every theme.
- Timers are readable at arm's length. State is never conveyed by color alone; add a shape or label.
- Logging never requires typing. Confirm actions with a brief vibration where supported; the apps are silent by default.
- Respect reduced motion. Motion is slow and meaningful, never decorative churn. The allowed motion is listed in DESIGN-SPEC section 7: screen transitions of 150 to 900 ms that show where things go, and slow ambient loops (cycles of 3 s or more, amplitude of 4 px or 4 degrees at most) on the app's character. Everything else is static. Under reduced motion nothing moves.
- Desktop (for judges): show the phone-width app centered, with context around it (what the app is, demo controls).

## Two apps, two identities

Someone shown a one-second screenshot must be able to name the app. The apps differ in palette, typography, iconography, motion, and metaphor, and share only the skeleton's ergonomics.

| | Witching Hour | Dengue Vigil |
|---|---|---|
| Scene | Candlelit nursery, 3 a.m. | The night watch over a fever |
| Palette | Near-black, ember red/amber, candle glow | Warm paper and deep green by day, green-black and mint at night, with kantha running-stitch details and one color per record type; red only for warning signs and Go to hospital now |
| Signature | The ghost timer: a quiet ghost that grows more present as time since the last feed grows. The ghost sits inside a night dial from 8 pm to 8 am that shows tonight's feeds, diapers and sleep. | The fever-breaks turn: when the fever drops, the screen shifts into the 48-hour critical watch, shown as a time-burning motif: a lantern. Bati, a hurricane lantern in a Bangladeshi window with mosquito-net curtains. Its oil gauge shows elapsed time since the fever came down. It never changes color at 24 h or 48 h. |
| Tone | Lullaby-quiet, gentle humor | Serious, protective, Bangla-first |

Spooky motifs must serve a function: they mark time, urgency, and handoff. Never mock illness, babies, or death. No gore, no jump scares, and no red everywhere: urgent red is for urgent alerts only. Color shifts must not imply a clinical threshold unless a cited rule defines one.

## Visual QA

- Screenshot every P0 screen of both apps at 390×844 and 1280×800, in each theme, and keep the current set in `docs/demo/screens/`.
- Before each gate, the critic compares both apps side by side for distinctness and for legibility at low screen brightness.
