import { asDuration, MS_PER_HOUR, type RuleSpec } from "@vigil/core";
import { CITATIONS } from "./generated/citations.js";

const cite = (id: string) => {
  const c = CITATIONS[id];
  if (!c) throw new Error(`no citation ${id}`);
  return c;
};

// Q-010 (verified): 38 C is 380 tenths. Single bound, no range.
// Q-013 (verified) is shipped disabled: the core count rule cannot start after day 5 (SK-REQ-4) and would fire on every empty day.
export const rules: readonly RuleSpec[] = [
  {
    id: "wh.fever_under_3m",
    kind: "threshold",
    enabled: true,
    severity: "urgent",
    messageKey: "wh.rule.fever_under_3m.msg",
    citation: cite("Q-010"),
    event: { type: "wh.temp", where: [{ field: "ageBand", equals: "under3m" }] },
    field: "tenthsC",
    op: "gte",
    value: 380,
  },
  {
    id: "wh.wet_diaper_min",
    kind: "count",
    enabled: false,
    severity: "due",
    messageKey: "wh.rule.wet_diaper_min.msg",
    citation: cite("Q-013"),
    event: { type: "wh.diaper_wet" },
    window: asDuration(MS_PER_HOUR * 24),
    op: "lte",
    n: 5,
  },
];

export const disabledReasons: Readonly<Record<string, string>> = {
  "wh.wet_diaper_min": "P2. Needs a clinical review and SK-REQ-4 (start after day 5).",
};