import { asInstant, MS_PER_HOUR, MS_PER_MINUTE, type EventData, type ScreenContext } from "@vigil/core";
import { LogSheet } from "@vigil/core/ui";
import { useState } from "preact/hooks";
import { citedBlocks } from "../data/citedBlocks.js";
import { runningFeed, runningSleep } from "../domain/feed.js";
import { dayBins } from "../domain/bins.js";
import { BottleSheet } from "./Bottle.js";
import { Cited } from "./Cited.js";
import { TempSheet } from "./Temp.js";
import { defOf, errText } from "./util.js";

const AGO = [0, 5, 15, 30] as const;
const CRY = "wh.cry_start";

type View = "home" | "more" | { sheet: string };

/**
 * Tonight's one-tap grid, and the views the More sheet opens (`start`): Crying ("More logs") and the sheets.
 * `ago` (the "When did it happen?" offset) lives in the sheets and the More view, not on the grid: the grid always logs now,
 * so the hero and the six tiles fit above Get help now at 360 x 640 (WH-REVISION 7).
 */
export function Home(props: ScreenContext & { start?: View }) {
  const { start, ...ctx } = props;
  const { vigil, snapshot, t, fmt } = ctx;
  const [view, setView] = useState<View>(start ?? "home");
  const [ago, setAgo] = useState<number>(0);
  const [err, setErr] = useState<string | null>(null);

  // The Crying view and the sheets opened from More are their own screens: leaving them goes back to More's view or to Tonight.
  const home = (): void => {
    setAgo(0);
    if (start === "more") setView("more");
    else if (start !== undefined) ctx.go?.("home");
    else setView("home");
  };
  const log = async (type: string, data: EventData = {}): Promise<void> => {
    const from = view;
    setErr(null);
    const r = await vigil.log({
      watchId: snapshot.watch.id,
      type,
      data,
      ...(ago > 0 ? { occurredAt: asInstant(snapshot.now - ago * MS_PER_MINUTE) } : {}),
    });
    if (!r.ok) return setErr(errText(t, r.error));
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(40);
    setAgo(0);
    if (start !== undefined && start !== "more") return ctx.go?.("home");
    // A slow save (WebKit IndexedDB) must not close a sheet the caregiver opened after this tap: only leave the view
    // the log came from.
    setView((v) => (v === from ? (start === "more" ? "more" : "home") : v));
  };
  const tap = (type: string): void => {
    const def = defOf(ctx, type);
    if (def && def.fields.length > 0) setView({ sheet: type });
    else void log(type);
  };
  const btn = (type: string, size?: "secondary") => {
    const def = defOf(ctx, type);
    return def ? (
      <button key={type} type="button" class={`vk-btn${size === undefined ? " vk-primary" : ""}`} onClick={() => tap(type)}>
        {t(def.labelKey)}
      </button>
    ) : null;
  };

  const when = (
    <div class="wh-when" role="group" aria-label={t("wh.when.label")}>
      <span class="wh-when-label">{t("wh.when.label")}</span>
      {AGO.map((m) => (
        <button key={m} type="button" class="vk-btn" aria-pressed={ago === m} onClick={() => setAgo(m)}>
          {t(`wh.when.${m === 0 ? "now" : String(m)}`)}
        </button>
      ))}
    </div>
  );
  const error = err !== null ? <p class="wh-err" role="alert">{err}</p> : null;

  if (typeof view === "object") {
    const def = defOf(ctx, view.sheet);
    if (!def) return <div />;
    // Bottle and Temperature carry their own "When" chips inside the sheet (wh-app.html); any other sheet keeps the bar above.
    const own = view.sheet === "wh.feed_bottle" || view.sheet === "wh.temp";
    return (
      <div class="wh-home wh-home-sheet">
        {error}
        {own ? null : when}
        {view.sheet === "wh.feed_bottle" ? (
          <BottleSheet ctx={ctx} when={when} onSubmit={(d) => void log(def.type, d)} onCancel={home} />
        ) : view.sheet === "wh.temp" ? (
          <TempSheet ctx={ctx} when={when} onSubmit={(d) => void log(def.type, d)} onCancel={home} />
        ) : (
          <LogSheet def={def} t={t} onSubmit={(d) => void log(def.type, d)} onCancel={home} />
        )}
      </div>
    );
  }

  if (view === "more") {
    // The Crying screen (wh-app.html sheetCry): Crying and Calm again, this baby's own 7 days, then the verified RCH and NHS quotes.
    const cry = citedBlocks.find((b) => b.use === "crying_peak" && b.enabled && b.citation !== null);
    const coping = citedBlocks.filter((b) => b.use === "coping" && b.enabled);
    const cutoff = snapshot.now - 24 * MS_PER_HOUR;
    const cries = snapshot.events.filter((e) => e.type === CRY && e.occurredAt >= cutoff).length;
    const bins = dayBins(snapshot.events, snapshot.now).slice().reverse();
    const top = Math.max(1, ...bins.map((b) => b.cryMin));
    return (
      <div class="wh-home wh-home-sheet wh-crying">
        {error}
        <h2 class="wh-ttl">{t("wh.cry.title")}</h2>
        <div class="wh-two">
          {btn("wh.cry_start")}
          {btn("wh.cry_end", "secondary")}
        </div>
        {when}
        <section class="wh-card">
          <p class="wh-cap2">{t("wh.cry.week")}</p>
          <ul class="wh-bars">
            {bins.map((b) => {
              const label = b.daysAgo === 0 ? t("wh.cry.today") : t("wh.cry.day", { n: fmt.number(b.daysAgo) });
              return (
                <li key={b.daysAgo}>
                  <i style={{ height: `${Math.max(3, Math.round((b.cryMin / top) * 96))}px` }} aria-hidden="true" />
                  <span aria-hidden="true">{label}</span>
                  <span class="wh-sr">{t("wh.cry.bar", { label, m: fmt.number(b.cryMin) })}</span>
                </li>
              );
            })}
          </ul>
          <p class="wh-fine">{t("wh.week.note")}</p>
          <p class="wh-fine">{t("wh.cry.count", { n: fmt.number(cries) })}</p>
        </section>
        {cry ? <Cited block={cry} t={t} /> : null}
        <p class="wh-cap2 wh-coping">{t("wh.cb.coping_title")}</p>
        {coping.map((b) => <Cited key={b.id} block={b} t={t} />)}
      </div>
    );
  }
  const running = runningFeed(snapshot.events);
  const sleeping = runningSleep(snapshot.events) !== null;
  const tile = (type: string, kind: "feed" | "diaper" | "sleep", iconId: string, run = false) => {
    const def = defOf(ctx, type);
    if (!def) return null;
    return (
      <button key={type} type="button" class={`wh-tile${run ? " wh-tile-run" : ""}`} onClick={() => tap(type)}>
        <span class={`wh-ci wh-ci-${kind} wh-i-${iconId}`} aria-hidden="true" />
        {t(def.labelKey)}
      </button>
    );
  };
  // WH-REVISION 7: while a feed runs the grid becomes Feed done and Switch (QA-WH-G4 #4: ending a feed is one tap on Tonight).
  const other = running?.type === "wh.feed_left" ? "wh.feed_right" : "wh.feed_left";
  return (
    <div class="wh-home wh-tonight">
      {error}
      {running !== null ? (
        <div class="wh-feedrow" role="group" aria-label={t("wh.feed.running")}>
          <button type="button" class="wh-done" onClick={() => tap("wh.feed_end")}>
            {t("wh.type.feed_end")}
          </button>
          <button type="button" class={`wh-switch ${other === "wh.feed_left" ? "wh-sw-l" : "wh-sw-r"}`} onClick={() => tap(other)}>
            {t("wh.feed.switch")}
          </button>
        </div>
      ) : (
        <div class="wh-grid" role="group" aria-label={t("wh.home.since_feed")}>
          {tile("wh.feed_left", "feed", "sideLeft")}
          {tile("wh.feed_right", "feed", "sideRight")}
          {tile("wh.feed_bottle", "feed", "bottle")}
          {tile("wh.diaper_wet", "diaper", "drop")}
          {tile("wh.diaper_dirty", "diaper", "diaper")}
          {sleeping ? tile("wh.sleep_end", "sleep", "sleep", true) : tile("wh.sleep_start", "sleep", "sleep")}
        </div>
      )}
    </div>
  );
}
