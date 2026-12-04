// The demo (UI v2 U2-E05, dengue-vigil R16): "Day 4, the fever breaks". It runs on an in-memory store, so nothing the
// visitor does is saved, and a reload starts it again. Every time is counted back from the clock, so the story is the same
// whenever it opens: the illness started a little over three days ago, three temperatures were logged on days 1 to 3, and
// the fever came down 25 minutes ago, which opens the 48-hour watch. No log entry here is a clinical rule or a quote.
import { asInstant, createVigil, deviceIdSource, SystemClock, type Clock, type EventData, type EventStore, type Lang } from "@vigil/core";
import { FIRST_RUN_META_KEY, LANG_META_KEY, THEME_META_KEY } from "@vigil/core/ui";
import { MS_PER_DAY, MS_PER_HOUR } from "./data/constants.js";
import { config } from "./config.js";
import { en } from "./i18n/en.js";
import { bn } from "./i18n/bn.js";

const MS_PER_MINUTE = 60_000;

/** The story as offsets before "now", in ms, oldest first. Temperatures are tenths of a degree Celsius. */
export const DEMO_STORY = {
  illnessStartAgo: 3 * MS_PER_DAY + MS_PER_HOUR,
  temperatures: [
    { ago: 3 * MS_PER_DAY - 5 * MS_PER_HOUR, tenths: 391 },
    { ago: 2 * MS_PER_DAY - 3 * MS_PER_HOUR, tenths: 394 },
    { ago: 1 * MS_PER_DAY + 2 * MS_PER_HOUR, tenths: 388 },
  ],
  feverBreakAgo: 25 * MS_PER_MINUTE,
} as const;

/**
 * Fills `store` with the demo and returns nothing; `mountApp` then finds the one watch. `prefs` are copied from the
 * visitor's own settings (read only), so the demo opens in their language and theme.
 */
export async function seedDemo(store: EventStore, prefs: { lang: Lang; theme: string | null }, clock: Clock = SystemClock): Promise<void> {
  await store.setMeta(LANG_META_KEY, prefs.lang);
  if (prefs.theme !== null) await store.setMeta(THEME_META_KEY, prefs.theme);
  await store.setMeta(FIRST_RUN_META_KEY, true);
  let n = 0;
  const vigil = await createVigil({ config, store, clock, ids: deviceIdSource("demo", clock, { next: () => n++ }) });
  const label = (prefs.lang === "bn" ? bn : en)["dv.demo.patient"]?.text ?? "Demo";
  const watch = await vigil.createWatch(label);
  const now = clock.now();
  const at = (ago: number) => asInstant(now - ago);
  const log = (type: string, data: EventData, ago: number) =>
    vigil.log({ watchId: watch.id, type, data, occurredAt: at(ago) });
  await log("illness_start", { ageGroup: "child" }, DEMO_STORY.illnessStartAgo);
  for (const t of DEMO_STORY.temperatures) await log("temperature", { value: t.tenths, unit: "C" }, t.ago);
  await log("fever_break", {}, DEMO_STORY.feverBreakAgo);
}
