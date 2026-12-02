# G1-FIX report

Status: DONE. Lane: Spec steward. Branch g1-fix. Source: docs/run/reviews/G1-critic.md fixes 3, 4, 7, 8.

Changes (all logged in each spec's Kiro review log):
- vigil-skeleton/tasks.md: SK-08 Req R13.2, R16.7; SK-83 Req R15.3; R16 added to SK-02, SK-22, SK-42, SK-50, SK-61. Baseline compression plan (drop skeleton P2, file transfer, serialize SK-01..08 and heavy runs). G2 minimum: SK-01, 02, 04, 05, 06, 08.
- vigil-skeleton/requirements.md: new R16 App extension hooks.
- vigil-skeleton/design.md: new 3.14 (handoffExtras, langs, date field, selector list, tri-state checklist, HelpConfig, FirstRunConfig); AppConfig gains handoffExtras, langs.
- Accepted: WH SK-REQ-1, 3, 5, 6, 7, 8; DV SR-1, 3, 4, 8, 10. Declined with reason: SK-REQ-2, SK-REQ-4, SR-2, 5, 6, 7, 9.
- clinical-guardrails requirements and design: Copy_Lint scoped per app (WH ml/oz vs DV mL); U+FFFD or invalid UTF-8 in any quote fails the citation check (R3.0).
- dengue-vigil/tasks.md: DV-02 now listed before DV-01; note that it is first among clinical tasks. Log row in DV requirements.
- witching-hour/requirements.md: log row for accepted and declined requests.

Checks: docs-only change, no code run. Not checked: Req ids of the other specs' tasks; quotes.json not touched (Clinical lane).
Risk: CG-05, CG-08 and WH tasks need the conductor to pass on the new R16 and R3.0 text.
