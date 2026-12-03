# DV medicines screen: layout proposal

**Proposal, not approved by Koushik.** Written 2026-12-04 by the front-end designer for DV-REVISION section 8 ("the medicines screen is not designed yet"). No app file was changed.

Scope: `apps/dengue-vigil/src/screens/meds.tsx` (`MedsScreen`, `PlanRow`, `PlanForm`). Behaviour stays as it is: no defaults, no presets, no amounts, dose guard from the core. This proposal changes only layout, tokens and type.

Every token and size below comes from `DV-REVISION.md`. The section number in brackets is where it comes from. Anything not in DV-REVISION is listed in "Gaps" at the end. There is no PNG for this screen.

References (ideas only, no images): `docs/design/references.md`, heading "DV medicines screen, 2026-12-04".

## 1. Where it sits

Medicines opens from More ("Medicines", `dv.more.meds.sub` "Plans from your label"). It is a pushed screen (280 ms slide, section 6), so it has a back circle and no page title in the lowercase style. The tab bar, the hospital pill and the 150 px fade are the same as on every DV screen (section 3). Page bottom padding 176 so the last control clears the pill. Page `page`, padding 12 16 (section 4).

## 2. Order from the top

1. **Top row**, 48 tall, 10 below. Left: back circle, 48, `card`, back glyph 22. Right: language pill, 48 tall, padding 0 16, radius 24, `card`, 14 / 600 (same as Today). Nothing in the centre.
2. **Screen title** `dv.med.title` ("Medicines"), 26 / 700, centred, 12 below (section 2, "Screen title"). Bangla line height 1.5.
3. **Bangla draft chip**, Bangla only, `dv.today.draft`: the same chip as Today (28 tall, radius 14, `chip`, 12 / 600, centred), 12 below the title.
4. **Plan cards**, one per plan, in the order the core returns them, gap 12. List with `aria-label` = `dv.med.title`. Archived plans stay hidden as now.
5. **Add card** `dv.med.add`, 12 below the last plan card (24 below it when there are no plans: it is then the only card).

## 3. Plan card

`card`, radius 28, padding 18 18 16 (16 16 14 at 360), `shadow`. Inside, top to bottom:

- **Name**: the caregiver's text, 16 / 600 `ink` (Body strong), one line then wrap, never truncated.
- **Two chips**, 10 below, in one wrapping row, gap 8. Each chip 28 tall, radius 14, padding 0 12, `chip`, text `ink` 12 / 600 (chip text is never `ink2`, section 1):
  - `{gap} {dv.unit.minutes}` (number through `ctx.fmt.number`);
  - `dv.med.maxShort` ("Most in 24 hours: {n}").
- **Log button**, 16 below the chips: full width, 56 tall, radius 28, `btn` / `btnInk`, 16.5 / 600 (15.5 at 360), capsule glyph 20 then `dv.med.log` ("Log a dose now"), gap 8. Press scale .97, 120 ms (section 6).

### Blocked state (dose guard said no)

The panel appears inside the card, 14 below the button, with `role="alert"`. It is not red: red is only for the hospital (look rule, DV-REVISION intro). It uses the `chip` tint, which is the "due" tint in section 1.

- Container: `chip`, radius 20, padding 14 16.
- Row 1: `icon-warn.svg` 18 in `ink` (decorative, `aria-hidden`), 10 gap, `dv.med.blocked` 14.5 / 600 `ink`.
- Row 2, 10 below, only when a next time exists: caps label `dv.med.nextAllowed` (12 / 700, tracking 0.16em, uppercase, in `ink`, not `ink2`, because `ink2` on `chip` is not in the contrast table), then the time on the next line, 18 / 700 `ink` (the section heading size), tabular.
- Row 3, 6 below, only when known: `dv.med.lastBy` and the name, 13.5 / 400 `ink` (use `ink`, same reason).
- Reason field, 12 below: grey line `dv.med.reason` 13.5 `ink2` is on `chip`, so use `ink` there too. Input 52 tall, radius 26, 1.5 px `line`, fill `card`, text 16 / 600 `ink`.
- Override button, 12 below: ghost, full width, 52 tall, radius 26, 1.5 px `line`, no fill, 16.5 / 600 `ink`, text `dv.med.override` ("Log it anyway"). Opacity .35 and not pressable until the reason has text (same dim rule as "Save check", section 8). It is never the primary button, so the quiet choice is the safe one.
- The panel clears when a dose is logged, as now.

## 4. Add card

Same card shape as a plan card.

- Heading `dv.med.add`, 18 / 700, tracking -0.01em (Section heading).
- `dv.med.fromLabel` 13.5 / 400 `ink2`, 4 below. This is the only place the "copy from your prescription or label" prompt appears, and it stays above all three fields.
- Three fields, 16 between, each a `<label>` wrapping its input (keeps the current markup):
  - label text 13.5 / 400 `ink2` (`dv.med.name`, `dv.med.gap`, `dv.med.max`), 6 above the input; the two long labels wrap, never truncate;
  - input 52 tall, radius 26, 1.5 px `line`, fill `card`, padding 0 20, 16 / 600 `ink` (16 px or more stops iOS zoom on focus);
  - on focus the border becomes 1.5 px `ink`;
  - gap and max keep `inputMode="numeric"`; no placeholder, no default value (clinical-safety: no defaults).
- Invalid message `dv.med.invalid`, `role="alert"`, 12 below the last field: `chip` box, radius 20, padding 12 16, `icon-warn.svg` 18 then 14.5 / 600 `ink`. Not red.
- Save button, 16 below: full width, 56 tall, radius 28, `btn` / `btnInk`, 16.5 / 600 (15.5 at 360), label `core.log.save`.

## 5. At 360 x 640

Same order. Card padding 16 16 14. Button text 15.5. Plan cards and the add card scroll under the fade, so nothing here has a fixed height. Nothing on this screen needs to be visible without scrolling, so rule 12.4 (Today button position) does not apply.

## 6. Night

Use the Night column of section 1: `page` #000000, `card` #1C1C1E, `chip` #2C2C2E, `line` #2E2E31, `btn` #EDEDEE with `btnInk` #111111, no shadow. Contrast pairs used, all from the table in section 1: `ink` on `card` 15.21, `ink` on `chip` 12.46, `ink2` on `card` 6.78, `btnInk` on `btn` 16.14. Input fill `card` sits on `card`, so the 1.5 px `line` border carries the edge; at night `line` is #2E2E31 on #1C1C1E, which is a decorative edge, and the text inside is what the contrast test reads. Focus uses `ink`.

## 7. Copy: keys used

All exist in `apps/dengue-vigil/src/i18n/en.ts` already. No new key is needed.

`dv.med.title`, `dv.med.add`, `dv.med.fromLabel`, `dv.med.name`, `dv.med.gap`, `dv.med.max`, `dv.med.invalid`, `dv.med.maxShort`, `dv.med.log`, `dv.med.blocked`, `dv.med.nextAllowed`, `dv.med.lastBy`, `dv.med.reason`, `dv.med.override`, `dv.unit.minutes`, `dv.today.draft`, `core.log.save`.

## 8. Accessibility

- Every control 48 px or taller (inputs 52, buttons 52 and 56, back circle 48).
- Back circle: `aria-label` from the existing back key used on the Check screen.
- The blocked panel keeps `role="alert"`; the stop glyph is `aria-hidden`.
- Reduced motion: no animation on this screen except the push slide and press scale, both off under reduced motion (section 6).

## Gaps (the builder or Koushik decides)

1. **No empty-state text.** There is no existing key for "no plans yet". The proposal shows only the add card then. A new key would need an English and a Bangla DRAFT string and the R15.3 word test.
2. **Page title style.** Other tab pages use a lowercase title with a period (`dv.page.*`). Medicines is a pushed screen, so the proposal uses the 26 / 700 screen title and the existing key. If Koushik wants `medicines.`, a new key `dv.page.meds` is needed.
3. **Plan chip size and the input and ghost-button sizes** reuse numbers from other parts of DV-REVISION (Bangla draft chip 28 / 14, answer pills 52 / 26, button 56 / 28). No new size is introduced, but the combination is new.
4. **Next allowed time before a tap** (showing it on the card at rest) would need a logic change to read the guard without logging. It is left out; the proposal keeps today's behaviour of showing it only after a block.
5. **No reminders or notifications.** Reference apps show reminder time pickers and on/off switches. They were not taken: the app has no notifications and no server.
