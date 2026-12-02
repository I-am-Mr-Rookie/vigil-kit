---
inclusion: always
---

# Kiro evidence (judged: depth, value, and strategy of Kiro use)

Capture evidence while you work, never after the fact, and only genuine evidence.

- **Devlog.** After each completed spec task, append an entry to `docs/kiro/devlog.md`: time · task id · Kiro features used (spec, steering, hook, property-based test, Crew lane or wave, MCP or Powers if any) · concrete output · why it mattered · commit or test link.
- **Specs.** Keep requirement refinements visible in each spec's "Kiro review log". Keep traceability from design property → test → requirement.
- **Hooks.** When a hook catches or blocks something real, log what it caught and what happened next. A test that exercises a hook is labeled as a test, not as a catch.
- **Property tests.** When a property test finds a counterexample, save the shrunk input, the fix commit, and the passing rerun.
- **Steering.** When a steering rule changes an output, log the before and after.
- **Crew.** Record which lanes ran in parallel, gate outcomes, and re-plans, taken from real run records.
- **Extras.** Use MCP, Powers, or custom agents only for a real need. Log the need and the limited permissions granted.
- **Honesty.** Never fabricate, back-date, stage, or embellish evidence. If something did not happen, it does not appear in the evidence map.
- **Screenshots.** Keep screenshots of Kiro artifacts (spec view, a hook firing, property-test output, Crew lanes) in `docs/kiro/screens/` for the README and the demo.
