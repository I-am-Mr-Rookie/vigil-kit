---
inclusion: always
---

# Repository structure

Kiroween Skeleton Crew requires one repository with a shared foundation and two separate app folders. The root `/.kiro/` must be tracked.

```
/.kiro/                  specs, steering, hooks (+ agents/settings if used); tracked, never ignored
/skeleton/               domain-agnostic core + UI primitives; no app vocabulary, no clinical numbers
/apps/witching-hour/     App A: newborn nights (event types, cited rules, copy, theme, screens)
/apps/dengue-vigil/      App B: dengue home watch (event types, cited rules, copy en + bn, theme, screens)
/docs/                   run records, Kiro evidence, clinical sources, demo kit, Devpost text, provenance
README.md · LICENSE (MIT)
```

## Boundaries

- Apps use `/skeleton` only through its public interface. `/skeleton` never imports from `/apps`, and the apps never import from each other.
- Clinical content (rules, thresholds, warning-sign text, help lists) lives in app-owned data files that reference source ids from `docs/clinical/`. It is never hard-coded in UI components.
- An automated check fails the build if app vocabulary (for example: feed, diaper, nappy, dengue, platelet, vomit, urine, fever) or clinical numbers appear in `/skeleton`.
- Each app builds, tests, and deploys on its own; the root runs everything.

## Docs layout

| Path | Purpose | Writer |
|---|---|---|
| `docs/run/RUN-STATE.md` | Live status: current gate, lanes, in-flight dispatches, last green commit, blockers, next actions, Reviews for Koushik | Conductor |
| `docs/run/RUNS.md` | Dispatch ledger: one row per dispatch | Conductor |
| `docs/run/runs/<RID>.md` | Dispatch report, at most 20 lines | The dispatch |
| `docs/run/DECISIONS.md` | Decision log (append-only) | Any agent |
| `docs/run/reviews/` | Critic report per gate | Critic |
| `docs/run/HANDOFF.md` | Final handoff to Koushik | Conductor |
| `docs/kiro/devlog.md` | Evidence log: Kiro feature → task → output → why → link (append-only) | Any agent |
| `docs/kiro/evidence-map.md` | Curated evidence for README and Devpost | Release lane |
| `docs/kiro/screens/` | Screenshots of Kiro artifacts | Any agent |
| `docs/clinical/` | Source registry, quote audit, Bangla translation review | Clinical lane |
| `docs/demo/` | Demo script, shot list, demo links, app screenshots | Release lane |
| `docs/devpost/` | Exact Devpost text as filled | Release lane |
| `docs/PROVENANCE.md` | What was prepared outside Kiro (append-only) | Conductor |
| `docs/THIRD-PARTY.md` | Dependencies and licenses | Whoever adds a dependency |
