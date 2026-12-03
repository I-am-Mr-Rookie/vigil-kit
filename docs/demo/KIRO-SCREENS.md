# Kiro screenshots Koushik must capture

Only you can make these, because they come from the Kiro IDE and the Crew dashboard, not from the repo. Save each as PNG in `docs/kiro/screens/` with the file name below, then commit them. Show only what you want public. Hide credits, account names and tokens.

`docs/kiro/screens/` does not exist yet. Create it.

| File name | What to capture | How |
|---|---|---|
| `spec-view.png` | The spec view of `.kiro/specs/dengue-vigil` (requirements, design, tasks) | Kiro IDE, Specs panel. Show a requirement and its tasks |
| `spec-property.png` | A property in `design.md` mapped to a requirement id | Open `.kiro/specs/vigil-skeleton/design.md`, scroll to the property table |
| `steering.png` | The steering list and `clinical-safety.md` | Kiro IDE, Steering panel |
| `hook-config.png` | The three hooks listed and enabled | Kiro IDE, Agent Hooks panel |
| `hook-fires.png` | The skeleton hook running and failing, then passing, during the staged trigger | Follow "The hook moment" in [`SHOT-LIST.md`](SHOT-LIST.md). Take it only if the hook really ran. If it did not, skip this file |
| `property-tests.png` | Terminal output of `npm run test:full`: tests passed at 1,000 cases | Run it in the repo root, screenshot the summary |
| `crew-lanes.png` | The Crew dashboard with the lanes (Core, Witching Hour, Dengue Vigil, and others) | Crew dashboard, the work board |
| `crew-runs.png` | `docs/run/RUNS.md` open, showing dispatch rows | Any editor |

After you add them:

- [ ] Add one line per file to `docs/kiro/devlog.md`: date, file, what it shows. Mark `hook-fires.png` as "staged demo trigger".
- [ ] Remove the "Screenshots of Kiro itself" TODO line in `docs/kiro/evidence-map.md`.
- [ ] Remove the matching TODO in `docs/devpost/kiro-writeup.md`.
