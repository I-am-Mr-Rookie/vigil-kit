# Witching Hour design brief (DS-WH, 2026-12-03)

Direction: warm, calm, clean and modern. Soft rounded shapes, generous space, one confident accent (candle amber). Friendly but dignified. The spooky motif is small and has a job: the ghost timer. Steering (`design-language.md`, `clinical-safety.md`) wins over any skill or reference.

Scene: a nursery at 3 a.m. lit by one candle. Dengue Vigil is ink, indigo and bone; Witching Hour is warm near-black, amber and bone, with a soft serif display face. A one-second screenshot should name the app.

## Type

| Role | Face | Use |
|---|---|---|
| Display and numbers | Fraunces (variable, SOFT axis at 100, latin subset), OFL-1.1 | Titles, ghost timer, steppers. Lining, tabular figures. |
| Text and controls | Plus Jakarta Sans (variable, latin subset), OFL-1.1 | Body, buttons, tabs, labels |

Both are self-hosted from npm (`@fontsource-variable/*`), bundled by Vite and precached by the service worker. No CDN, no runtime font calls. Fallbacks (Georgia, Segoe UI) cover only the first paint.

Scale (px): 12 tab, 13 caps label, 15 body, 17 input, 20 card title, 22 to 28 screen title, 40 to 48 ghost timer. Caps labels: 13 px, 700, 0.06 em tracking.

## Space, shape, depth

- Space: 4 / 8 / 12 / 16 / 20 / 24 / 32 px. Screen gutter 16, card padding 20.
- Radius: 12 (quotes), 16 (secondary buttons, inputs), 20 (tiles, alerts), 24 (cards, tab dock), 28 (sheets, ghost card), pill (primary actions, toast, chips).
- Depth: flat cards on a warm near-black, 1 px bone hairline at 11% alpha, one soft dark shadow. Sheets sit higher (stronger hairline, grabber). No glass, no gradients except the ghost's low candle glow.

## Palette (theme tokens, all AA against bg and surface; checked by `contrastReport` in `test/data.test.ts`)

| Token | Hex | Role |
|---|---|---|
| bg | #14100D | Warm near-black |
| surface | #1F1915 | Cards, dock |
| raised (app) | #2A221D | Secondary buttons, tiles |
| text | #F3E7D9 | Bone, never pure white |
| textDim | #C2AE9A | Labels, meta |
| accent | #F2A65A | Candle amber: primary fill, active tab, icons, quote rule |
| urgent | #FF9580 | Get help now, blocked dose, urgent alerts only |
| due | #EEC46A | Due alerts |
| info | #A9C3D3 | Info alerts |
| focus | #FFD59A | Focus ring, 3 px, 3 px offset |
| border | #6F5D50 | Input edge, dashed disabled edge |

The only claim for the palette is less glare for the caregiver. Red stays for urgent things.

## Controls (every element styled, no browser defaults)

- One button family. Secondary: raised fill, hairline, 16 radius. Primary: amber pill with dark ink (#24170C). Destructive confirm and Get help now: urgent tint and urgent outline, never amber.
- States: hover lightens, press scales to 0.97, focus-visible is the focus ring, disabled is a dashed outline with dim text, pressed choices get an amber tint and a check icon (shape, not colour only).
- Inputs: sunken fill, 1.5 px edge, focus ring glow, date picker in dark scheme. Scrollbars thin and warm. Text selection amber at 38%.
- Tab dock: rounded top, icon over label, active tab gets an amber icon and a soft amber pill. Bottom bar holds Get help now (56 px) under the dock on every screen.
- Toast (undo, offline ready): floating pill above the dock with the Undo pill on the right.
- Sheets: a 28 px card with a grabber, rises 12 px over 280 ms.
- Empty states: a small dim ghost over one line of copy.

## Icons

Own inline SVG, 24 px grid, 1.8 stroke, round caps and joins (`apps/witching-hour/src/glyphs/icons.ts`). Applied as CSS masks so they take the control's colour. Breast sides are a half-filled circle (left or right half), then bottle, drop, diaper, moon with z. Tabs: house, moon, capsule, swap arrows, phone with arrow, sliders.

## Motion

Slow and few: ghost floats 5 px over 4.8 s; sheets and toast rise once; buttons ease colour in 160 ms. Everything stops under `prefers-reduced-motion`. No flashes, no loops besides the ghost.

## The signature: ghost timer

A 28 px card at the top of Home. A bone ghost sits in a low amber glow; it grows clearer (opacity, size, glow) as time since the last feed grows. The time beside it is the meaning, in Fraunces at 40 to 48 px with a caps label. No colour shift and no threshold.

## Layout

Phone first at 360 to 440 px. Ghost card on top; the When row, More and the 3 by 2 log grid sit together at the bottom, above the dock, so logging stays in the bottom 40%. Desktop (900 px and up): the phone column centred with a soft top glow, the "what it does / does not" card to the right.

## Sources used

Skills read (guidance only, no code or assets copied): `design-taste-frontend` (one system, one button pair, finish every state, quiet micro-interactions; its effects and photo rules do not apply to a calm night app), `frontend-design` (commit to one direction, characterful type), `accessibility` (focus, targets, contrast). `myfront` was set aside at Koushik's request (personal taste, not wide appeal). Mobbin references: `docs/design/references.md`.
