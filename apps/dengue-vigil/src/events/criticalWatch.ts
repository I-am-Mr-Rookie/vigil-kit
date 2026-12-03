// Critical_Watch (design 3.2, P-DV-2, P-DV-17). Opens at the earliest effective fever_break. There is no closed state:
// time never closes it. Only voiding every fever_break returns "none". Later temperatures change nothing.
import { asInstant, effectiveEvents, type Duration, type Instant, type VigilEvent } from "@vigil/core";
import { CITATIONS } from "../data/citations.js";
import { hours } from "../data/constants.js";
import { lastCompleteCheck } from "../logic/checks.js";

export type CriticalWatch =
  | { status: "none" }
  | {
      status: "open";
      openedAt: Instant;
      sinceMs: Duration;
      markers: { h24: boolean; h48: boolean };
      lastCheckAt: Instant | null;
      nextCheckDueAt: Instant | null;
    };

export function criticalWatchAt(events: readonly VigilEvent[], now: Instant, signCheckEveryMs: Duration | null): CriticalWatch {
  const eff = effectiveEvents(events);
  const first = eff.find((e) => e.type === "fever_break");
  if (!first) return { status: "none" };
  const since = Math.max(0, now - first.occurredAt) as Duration;
  // Markers show only while Q-001 ("24-48 hours") is verified. They are text labels, never a color change (R14.3).
  const quoted = CITATIONS["Q-001"]?.verified === true;
  // "Last check" is the latest Complete_Check (UI v2 U2-R31.6): an interrupted check never resets the clock.
  const last = lastCompleteCheck(eff, now)?.occurredAt ?? null;
  return {
    status: "open",
    openedAt: first.occurredAt,
    sinceMs: since,
    markers: { h24: quoted && since >= hours(24), h48: quoted && since >= hours(48) },
    lastCheckAt: last,
    nextCheckDueAt: last !== null && signCheckEveryMs !== null ? asInstant(last + signCheckEveryMs) : null,
  };
}
