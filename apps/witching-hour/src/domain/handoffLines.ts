import { type Alert, type Formatter, type Translate, type WatchSnapshot } from "@vigil/core";
import { clock12 } from "./dial.js";
import { latestOf, lastFeed } from "./feed.js";

const DIAPER = new Set(["wh.diaper_wet", "wh.diaper_dirty"]);
const SLEEP = new Set(["wh.sleep_start", "wh.sleep_end"]);

/**
 * Plain-text handoff (WH-19 interim: core buildHandoff is not on main yet).
 * Every open or acknowledged alert is listed, always first, so a handoff never drops one (P-WH-6).
 */
export type HandoffInput = Pick<WatchSnapshot, "events" | "plans"> & { eval: { alerts: readonly Alert[] } };

export function handoffLines(s: HandoffInput, _fmt: Formatter, t: Translate, tzOffsetMin: number): string[] {
  const at = (n: number): string => clock12(n, tzOffsetMin);
  const out: string[] = [];
  for (const a of s.eval.alerts) if (a.state !== "resolved") out.push(`${t(`core.sev.${a.severity}`)}: ${t(a.messageKey)}`);
  for (const p of s.plans.filter((x) => !x.archived)) {
    const doses = s.events.filter((e) => e.type === "core.dose" && e.data["planId"] === p.planId);
    const last = doses.reduce<number | null>((m, e) => (m === null || e.occurredAt > m ? e.occurredAt : m), null);
    out.push(
      last === null
        ? t("wh.handoff.plan_none", { name: p.name })
        : t("wh.handoff.plan_last", { name: p.name, when: at(last), next: at(last + p.minGap) }),
    );
    for (const e of doses) {
      const o = e.data["override"];
      if (typeof o === "object" && o !== null && !Array.isArray(o)) out.push(t("wh.handoff.override", { name: p.name, when: at(e.occurredAt) }));
    }
  }
  for (const [key, e] of [
    ["wh.handoff.last_feed", lastFeed(s.events)],
    ["wh.handoff.last_diaper", latestOf(s.events, DIAPER)],
    ["wh.handoff.last_sleep", latestOf(s.events, SLEEP)],
  ] as const) {
    if (e !== null) out.push(t(key, { when: at(e.occurredAt) }));
  }
  return out;
}
