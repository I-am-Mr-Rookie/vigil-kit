# Dengue Vigil design brief (DS-DV, 2026-12-03)

Subject: a family member watching a dengue patient at home in Bangladesh, often at night, often on a mid-range Android phone, mostly in Bangla. The screen's one job is to show what was recorded and what to do next, and to keep "Go to hospital now" one tap away.

Direction: the night watch over a fever. Ink and indigo with bone. Calm, clean, soft rounded cards, generous space, one confident accent (indigo). Serious and protective. Red only for warning signs, urgent alerts and the hospital action. Clearly not Witching Hour (candle and ember on black, serif).

Skills read (guidance only, nothing copied): `design-taste-frontend`, `frontend-design`, `myfront`, `accessibility`, `bengali-nlp`. Steering (`design-language.md`, `clinical-safety.md`) wins on every conflict: no effects, no motion for show, no clinical meaning in color.

## Type

| Role | Face | Why |
|---|---|---|
| Bangla (all roles) | Anek Bangla, variable 100 to 800 | Modern, open counters, clear conjuncts and matras at small sizes; warmer and more distinctive than the Noto face Android already ships |
| Latin (all roles) | Hanken Grotesk, variable 100 to 900 | A warm modern grotesque (one of Koushik's top-rated UI faces in `myfront`); clear figures for timers |

- Self-hosted from `@fontsource-variable/*` (OFL-1.1), one file per script: `hanken-grotesk-latin-wght-normal.woff2` (35 KB) and `anek-bangla-bengali-wght-normal.woff2` (156 KB). `unicode-range` sends each script to its face. Vite emits both into `dist/assets`; the service worker precache list includes them, so the app reads the same offline. No CDN, no remote font.
- Stack: `"DV Hanken", "DV Anek Bangla", ui-sans-serif, sans-serif`. System faces appear only for a moment while the files load (`font-display: swap`).
- Scale (base 17 px = 16 px x 1.0625): caption 0.8, small 0.9, body 1, lead 1.15, h2 1.2, h1 1.75, display 2 (illness day and watch time). Weights: 500 body, 600 controls, 650 h2, 700 to 750 display. Line height 1.5 Latin, 1.62 Bangla. Uppercase eyebrows only in English; Bangla never gets letter-spacing or case changes.
- Numbers use `tabular-nums` so timers do not jitter.

## Color tokens (theme variables; `test/data.test.ts` checks AA on every pair)

| Token | Night | Day | Use |
|---|---|---|---|
| bg | `#11142B` ink | `#F2EDE2` bone | Page ground |
| surface | `#1A1F40` | `#FBF8F2` | Cards, bars |
| text | `#EFE9DC` bone | `#181B35` ink | Body and headings |
| textDim | `#B6BAD3` | `#4B5070` | Secondary text |
| accent | `#A9B4F6` periwinkle | `#3A45A6` indigo | The one accent: primary actions, today, sand |
| urgent | `#FF8F88` | `#AE2A2F` | Warning signs, urgent alerts, hospital action only |
| due | `#E9C374` | `#7A5200` | Due alerts |
| info | `#93C8D9` | `#1E5C75` | Notes |
| focus | `#F4E3B0` | `#181B35` | Focus ring, 3 px, offset 3 px |
| border | `#3E4677` | `#D3CCBC` | Hairlines |

Derived tints are `color-mix()` of these (accent 12 and 20 percent, text 12 and 24 percent for lines, urgent 13 percent for the red tint), so they follow the day/night switch. Shadows are soft and only read by day. Night uses no large bright fills; the only solid bright area is the hospital button.

## Shape, space, elevation

- Radius: cards 22 px, controls 14 px, small 10 px, chips and the people switcher are pills.
- Space: 8 px base; screen padding 16 px; card padding 20 px; 16 px between blocks, 10 px inside groups.
- Elevation: one card style (surface, 1 px hairline, soft shadow). Two boxes deep at most.

## Controls (one system)

- Secondary: soft raised surface, hairline border. Hover tints with the accent. Press scales to 0.98. Disabled is 50 percent with no hover.
- Primary: solid accent, ink or bone text (accent/bg pair is AA). Used once per screen: Start, Save check, The fever has come down, Save, Undo.
- Tiles: tinted accent with an icon, 64 to 96 px tall (log urine, log vomit, who is sick, when did it start).
- Hospital: solid red, 60 px tall, cross icon, pinned in the bottom bar on every screen.
- Pressed (aria-pressed): accent border plus a filled ring marker (shape, not color alone). On the sign check, "Yes" turns the row red-tinted; "Not sure" uses the accent.
- Inputs: no native look, 52 px tall, accent border and focus ring on focus. Language and digit choices are segmented controls. Scrollbars are thin and themed.
- Tap targets: primary 56 px or more, others 48 px or more (tabs 58 px, links 48 px).

## Iconography

Own 24 x 24 line drawings, 1.8 stroke, round caps and joins, drawn as CSS masks in `currentColor`: home, shield-check (sign check), capsule (medicines), card, handoff arrows, download (transfer), sliders (settings), hospital cross, phone, drop (urine), bowl (vomit), drop with plus (blood seen), thermometer, moon (theme), child, adult, undo. Severity keeps the core shapes (circle, triangle, octagon) with a word.

## Signature: the hourglass

The 48-hour critical watch is an hourglass drawn in SVG. The sand (accent) sits in the top bulb before the fever comes down; after that it moves to the bottom bulb in proportion to the hours passed out of 48. A thin stream pulses slowly (4 s) while the watch runs. Under reduced motion it is a still drawing. The hourglass marks time only. It does not change color or imply a threshold.

## Motion

Only feedback (160 to 180 ms color, 120 ms press) and the slow sand stream. No entrance animations, no scroll effects. `prefers-reduced-motion` removes all of it (core rule plus app rule).

## Layout

- Phone: people switcher and alerts pinned at the top (alerts scroll inside a capped area), the screen scrolls in the middle, the undo/offline toast, tabs, and the hospital bar sit below. Nothing scrolls under a fixed bar, so no control is ever covered (QA-DV-G5 finding 3b).
- Desktop: the phone-width app centered on a slightly lighter or darker ground with hairline edges.

## Known limits

- Tab labels in Bangla wrap to two or three lines at 390 px.
- The first person's default name and the raw "S-017" source label are data and core issues (QA-DV-G5 findings 4 and 5), not changed here.
