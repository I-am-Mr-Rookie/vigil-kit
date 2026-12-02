// Disabled-until-verified register (design section 6). A unit test keeps it equal to the rows with enabled: false.
export interface DisabledItem {
  readonly id: string;
  readonly needs: string;
  readonly fallbackKey: string;
}

export const DISABLED: readonly DisabledItem[] = [
  { id: "dv.urine.gap", needs: "DV-64 (Q-017 verified, enable with test and Bangla row)", fallbackKey: "dv.urine.recordOnly" },
  { id: "dv.vomit.blood", needs: "a verified blood-in-vomit quote", fallbackKey: "dv.go.blood" },
  { id: "dv.fever-break.auto", needs: "Q-020 (not verified)", fallbackKey: "dv.break.manual" },
  { id: "dv.avoid.advice", needs: "Q-020 (not verified)", fallbackKey: "dv.avoid.none" },
  { id: "emergency.999", needs: "Q-023 (not verified)", fallbackKey: "help.fallback" },
  { id: "emergency.16263", needs: "Q-022 (not verified)", fallbackKey: "help.fallback" },
  { id: "dv.fluids.guidance", needs: "a verified fluids quote", fallbackKey: "dv.fluids.countOnly" },
];

/** Rule ids that must be disabled in RULES. The other register rows have no rule row yet. */
export const DISABLED_RULE_IDS: readonly string[] = ["dv.urine.gap", "dv.vomit.blood"];
