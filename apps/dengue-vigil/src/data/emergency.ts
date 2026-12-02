// Emergency numbers. An entry is shown only when its quote is verified on an official source (R9.3).
// Q-022 and Q-023 are not verified, so nothing is shown and the screen says "Call your local emergency number".
import type { Citation } from "@vigil/core";
import { CITATIONS } from "./citations.js";

export interface EmergencyEntry {
  readonly labelKey: string;
  readonly tel: string;
  readonly quoteId: string;
}

export const EMERGENCY: readonly EmergencyEntry[] = [
  { labelKey: "dv.go.line999", tel: "999", quoteId: "Q-023" },
  { labelKey: "dv.go.line16263", tel: "16263", quoteId: "Q-022" },
];

export function emergencyNumbers(
  entries: readonly EmergencyEntry[] = EMERGENCY,
  cites: Readonly<Record<string, Citation>> = CITATIONS,
): readonly { labelKey: string; number: string; citation: Citation }[] {
  const out: { labelKey: string; number: string; citation: Citation }[] = [];
  for (const e of entries) {
    const c = cites[e.quoteId];
    if (c?.verified === true && c.quote.length > 0) out.push({ labelKey: e.labelKey, number: e.tel, citation: c });
  }
  return out;
}
