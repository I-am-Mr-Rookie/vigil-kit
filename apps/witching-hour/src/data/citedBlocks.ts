import type { Citation } from "@vigil/core";
import { CITATIONS } from "./generated/citations.js";

export interface CitedBlock {
  readonly id: string;
  readonly use: "get_help" | "crying_peak" | "coping" | "diaper_context";
  readonly quoteId: string | null;
  readonly citation: Citation | null;
  readonly enabled: boolean;
  /** Required when `enabled` is false. */
  readonly reason?: string;
  readonly leadKey?: string;
}

const block = (id: string, use: CitedBlock["use"], quoteId: string, leadKey?: string): CitedBlock => ({
  id,
  use,
  quoteId,
  citation: CITATIONS[quoteId] ?? null,
  enabled: true,
  ...(leadKey ? { leadKey } : {}),
});

const off = (id: string, use: CitedBlock["use"], reason: string): CitedBlock => ({
  id,
  use,
  quoteId: null,
  citation: null,
  enabled: false,
  reason,
});

export const citedBlocks: readonly CitedBlock[] = [
  block("wh.cb.help_fever", "get_help", "Q-011", "wh.lead.nhs"),
  block("wh.cb.help_dehydration", "get_help", "Q-012", "wh.lead.nhs"),
  block("wh.cb.crying_peak", "crying_peak", "Q-014", "wh.lead.rch"),
  block("wh.cb.diaper_context", "diaper_context", "Q-013", "wh.lead.nhs"),
  // Coping order: what to do first (put the baby down, never shake), then the RCH red flag.
  block("wh.cb.coping_putdown", "coping", "Q-024", "wh.lead.nhs"),
  block("wh.cb.coping_shake", "coping", "Q-039", "wh.lead.nhs"),
  block("wh.cb.coping_redflag", "coping", "Q-015", "wh.lead.rch"),
  off("wh.cb.emergency_number", "get_help", "Q-022 and Q-023 are not verified. The app shows the local-number line."),
];

export const enabledBlocks = (use: CitedBlock["use"]): readonly CitedBlock[] =>
  citedBlocks.filter((b) => b.enabled && b.use === use);