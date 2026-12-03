// Warning-sign items. The JSON file is the data (also read by tools/checks/citations.mjs).
import data from "./warning-signs.json";

export interface SignRule {
  readonly id: string;
  readonly itemId: string;
  readonly textKey: string;
  readonly quoteId: string;
  readonly enabled: boolean;
}

/** Always enabled. Cites Q-003. Lets the caregiver flag a worry that no listed item covers. */
export const GENERIC_SIGN_ID = "other";

export const SIGN_RULES: readonly SignRule[] = data.rules.map((r) => ({
  id: r.id,
  itemId: r.itemId,
  textKey: r.textKey,
  quoteId: r.citation.quoteId,
  enabled: r.status === "enabled",
}));

export const ENABLED_SIGN_ITEM_IDS: readonly string[] = [
  ...SIGN_RULES.filter((r) => r.enabled).map((r) => r.itemId),
  GENERIC_SIGN_ID,
];

/** Items with official Bangla text (IEDCR list), paired to the WHO item by meaning. Other items show a DRAFT Bangla translation. */
export const BN_OFFICIAL: Readonly<Record<string, string>> = { abdominal: "Q-B01", vomiting: "Q-B02", bleeding: "Q-B04", restless: "Q-B05" };
