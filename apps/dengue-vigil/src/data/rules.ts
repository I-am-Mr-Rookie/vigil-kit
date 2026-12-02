// Cited rules. Every row cites a quote id from CITATIONS (generated from docs/clinical/quotes.json).
// A row whose quote is not verified ships with enabled: false (see disabled.ts).
import type { RuleSpec } from "@vigil/core";
import { CITATIONS } from "./citations.js";
import { SIGN_CHECK_PARAM, VOMIT_1H, VOMIT_6H, URINE_AFTER_HOURS, WINDOW_FROM_DAYS, WINDOW_TO_DAYS, days, hours } from "./constants.js";
import { GENERIC_SIGN_ID, SIGN_RULES } from "./warningSigns.js";

const cite = (id: string) => {
  const c = CITATIONS[id];
  if (!c) throw new Error(`unknown quote ${id}`);
  return c;
};

/** Warning-sign rules: one per verified WHO list item (DV-02) plus the generic item. Item ids are checklist answers of `sign_check`. */
const signRules: readonly RuleSpec[] = [
  ...SIGN_RULES.map(
    (s): RuleSpec => ({
      id: s.id,
      kind: "checklist",
      enabled: s.enabled,
      severity: "urgent",
      messageKey: "dv.alert.sign",
      citation: cite(s.quoteId),
      event: { type: "sign_check" },
      itemIds: [s.itemId],
      op: "any",
    }),
  ),
  {
    id: "dv.sign.generic",
    kind: "checklist",
    enabled: true,
    severity: "urgent",
    messageKey: "dv.alert.sign",
    citation: cite("Q-003"),
    event: { type: "sign_check" },
    itemIds: [GENERIC_SIGN_ID],
    op: "any",
  },
];

export const RULES: readonly RuleSpec[] = [
  ...signRules,
  // Q-007: "Persistent vomiting (>=3 episodes in 1 hr. or >=4 episodes in 6 hrs.)". Each bound is its own rule, so the earliest fires first.
  {
    id: "dv.vomit.1h",
    kind: "count",
    enabled: true,
    severity: "urgent",
    messageKey: "dv.alert.vomit1h",
    citation: cite("Q-007"),
    event: { type: "vomit" },
    window: hours(VOMIT_1H.windowHours),
    op: "gte",
    n: VOMIT_1H.n,
  },
  {
    id: "dv.vomit.6h",
    kind: "count",
    enabled: true,
    severity: "urgent",
    messageKey: "dv.alert.vomit6h",
    citation: cite("Q-007"),
    event: { type: "vomit" },
    window: hours(VOMIT_6H.windowHours),
    op: "gte",
    n: VOMIT_6H.n,
  },
  // Q-006 "around 3-7 days after the first sign of illness". Earliest bound: Illness_Day 3 starts at anchor + 2 days.
  {
    id: "dv.window.who-3to7",
    kind: "phase",
    enabled: true,
    severity: "info",
    messageKey: "dv.banner.window",
    citation: cite("Q-006"),
    anchor: { type: "illness_start" },
    phases: [
      { id: "before", from: days(0), to: days(WINDOW_FROM_DAYS) },
      { id: "typical-critical", from: days(WINDOW_FROM_DAYS), to: days(WINDOW_TO_DAYS), alertSeverity: "info" },
      { id: "after", from: days(WINDOW_TO_DAYS), to: null },
    ],
  },
  // Q-004: watch for severe symptoms. The interval is the caregiver's choice; no default.
  {
    id: "dv.check.prompt",
    kind: "elapsed",
    enabled: true,
    severity: "due",
    messageKey: "dv.check.prompt",
    citation: cite("Q-004"),
    event: { type: "sign_check" },
    after: { kind: "caregiver", key: SIGN_CHECK_PARAM },
  },
  // DISABLED until DV-64: Q-017 is verified in quotes.json, but the Bangla row and test are not done yet.
  // Earliest bound of "4-6 hours" is 4 h.
  {
    id: "dv.urine.gap",
    kind: "elapsed",
    enabled: false,
    severity: "urgent",
    messageKey: "dv.alert.urine",
    citation: cite("Q-017"),
    event: { type: "urine" },
    after: { kind: "fixed", value: hours(URINE_AFTER_HOURS) },
  },
  // DISABLED: no verified quote for a blood flag as its own rule. Blood becomes a Go_Now reason instead (Q-003, Q-008).
  {
    id: "dv.vomit.blood",
    kind: "count",
    enabled: false,
    severity: "urgent",
    messageKey: "dv.alert.vomitBlood",
    citation: cite("Q-003"),
    event: { type: "vomit", where: [{ field: "blood", equals: true }] },
    window: hours(24),
    op: "gte",
    n: 1,
  },
];
