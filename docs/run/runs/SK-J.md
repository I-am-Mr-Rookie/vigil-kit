# SK-J: multi-subject, DONE except CI result (PR sk-j)
Design: a Watch is a person. Events, rules, dose guard, handoff were already scoped by watchId, so no event change. Added: AppConfig.shell.subjects flag; Vigil.renameWatch/deleteWatch/alertsAll/alertsAll$; EventStore.deleteWatch (memory + IndexedDB); ui/Subjects.tsx chips (56 px, name + shape + word); other people's alerts under their name in the banner; Settings rename/remove; export of all people; HandoffSummary.others + text lines; selected person kept in meta.
DV: apps/dengue-vigil/src/config.ts flag on; e2e apps/dengue-vigil/e2e/subjects.spec.mjs (alert of person 2 visible while person 1 open).
Checks (local): typecheck ok; npm test 184 pass; npm run check ok; DV e2e 28 pass, 1 fail.
The fail is tools/e2e/specs/a11y (target-size, sign list li 6). It fails the same with the flag off, so it is not from SK-J. Probably local fonts; CI will show.
Tests: skeleton/test/subjects.prop.test.ts (P-SK-16 isolation, handoff keeps other alerts, rename/delete, bundle), store.contract deleteWatch.
Skipped: WH e2e not run locally (flag off there); full-count (1000) run not done; reference model not extended (isolation tested against evaluate directly); Bangla keys are drafts.
Risks: deleteWatch is irreversible; confirm step is one extra tap.
