# Shot list

Voiceover is in [`SCRIPT.md`](SCRIPT.md). Setup is in [`RECORDING-CHECKLIST.md`](RECORDING-CHECKLIST.md). Times are from the start of the video.

Live URLs (checked 2026-12-03):

- Witching Hour: https://witching-hour-production-abcea114.up.railway.app
- Witching Hour demo night: https://witching-hour-production-abcea114.up.railway.app/?demo=1
- Dengue Vigil home page: https://dengue-vigil-production.up.railway.app/
- Dengue Vigil demo (Day 4, the fever breaks): https://dengue-vigil-production.up.railway.app/demo/?lang=en
- Dengue Vigil (English): https://dengue-vigil-production.up.railway.app/watch/?lang=en
- Dengue Vigil (Bangla): https://dengue-vigil-production.up.railway.app/watch/?lang=bn

| # | Time | Show (exact URL or file) | Click | Say |
|---|---|---|---|---|
| 1 | 0:00 to 0:15 | Witching Hour demo night, phone view (390x844 or a real phone): `/?demo=1` | Tap one feed button. Point at the ghost timer. | Script shot 1 |
| 2 | 0:15 to 0:40 | README, section "Why this matters": `README.md` on GitHub, https://github.com/I-am-Mr-Rookie/vigil-kit | Scroll to the two cited figures. | Script shot 2 |
| 3 | 0:40 to 1:05 | Kiro IDE. (a) `.kiro/specs/dengue-vigil/requirements.md` open in the spec view. (b) `.kiro/steering/clinical-safety.md`. (c) the hook moment below. | (a) scroll to a requirement and the property table in `design.md`. (b) scroll to "Forbidden". (c) save the scratch edit. | Script shot 3 |
| 4 | 1:05 to 1:30 | README diagram "One core, two apps", then `skeleton/api-surface.snap.txt` (176 entries, 180 lines) | Scroll the README diagram. Open the snapshot file. | Script shot 4 |
| 5 | 1:30 to 1:50 | Witching Hour, Medicine tab. Screenshot to match: `docs/demo/screens/wh-demo-dose-blocked-390.png` | Enter an interval and a daily maximum from a made-up label. Log a dose. Try a second. Show the block and the time. Tap "Log it anyway", type a reason. | Script shot 5 |
| 6 | 1:50 to 2:15 | Dengue Vigil: `/demo/?lang=en` (opens on Day 4 with the watch open), then the language switch at the top (EN or Bangla), then back | On first run pick who is sick and the start day. Tap "Fever came down". Show the 48-hour watch. Open a warning sign and "Why am I seeing this?". Tap "Go to hospital now". | Script shot 6 |
| 7 | 2:15 to 2:30 | Either app on a phone. Turn on airplane mode, reload. | Show the app still loads and logs. | Script shot 7 |
| 8 | 2:30 to 2:40 | Dengue Vigil home or README title | None | Script shot 8 |

## The hook moment (shot 3c)

What exists: three hooks in `.kiro/hooks/`. On save they run these checks:

| Hook | Runs on save of | Command |
|---|---|---|
| `vocab-on-save` | `skeleton/**/*` | `npm run check:skeleton` |
| `copy-lint-on-save` | app strings, `README.md`, `docs/devpost/**`, `docs/demo/**` | `npm run check:copy` |
| `guard-clinical-data-post` | `apps/*/src/data/**`, `docs/clinical/**` | `npm run check:citations` |

No hook has fired on a real problem in the build so far ([`docs/kiro/evidence-map.md`](../kiro/evidence-map.md), row 5). Do not say one did. This shot is a live trigger, staged on camera, and the video must say so ("I will break the rule on purpose").

How to trigger it without harm:

1. In the Kiro IDE, open the repo and confirm the hooks are on (Agent Hooks panel).
2. Open `skeleton/src/index.ts`. Add one comment line at the end: `// the baby feed`. The word "feed" is app vocabulary and the skeleton must not contain it.
3. Save. The hook runs `npm run check:skeleton`. Expect a failure that names the file and the word. If nothing runs, the hook did not fire: stop, do not claim it, and show the same check in a terminal instead (`npm run check:skeleton`).
4. Delete the line, save again. The hook runs again and passes.
5. Discard any leftover change: `git checkout -- skeleton/src/index.ts`. Never commit the test line.

Say what you saw, in your own words. Capture the screenshot for `docs/kiro/screens/` (see [`KIRO-SCREENS.md`](KIRO-SCREENS.md)). Add a line to `docs/kiro/devlog.md` marked "staged demo trigger".

## Fallback if a take runs long

Drop shot 2 (the README is on the Devpost page too). Shorten shot 7 to 5 seconds.
