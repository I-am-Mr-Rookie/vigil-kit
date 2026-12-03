import { asInstant, MS_PER_HOUR, MS_PER_MINUTE, type EventData, type ScreenContext } from "@vigil/core";
import { LogButton, LogSheet } from "@vigil/core/ui";
import { useState } from "preact/hooks";
import { citedBlocks } from "../data/citedBlocks.js";
import { runningFeed } from "../domain/feed.js";
import { BirthDate } from "./Birth.js";
import { BottleSheet } from "./Bottle.js";
import { Cited } from "./Cited.js";
import { TempSheet } from "./Temp.js";
import { defOf, errText } from "./util.js";

const AGO = [0, 5, 15, 30] as const;
const CRY = "wh.cry_start";

type View = "home" | "more" | { sheet: string };

/** `start` opens the "More logs" view or a sheet first; used by the More sheet rows (UI v2 Run A). */
export function Home(props: ScreenContext & { start?: View }) {
  const { start, ...ctx } = props;
  const { vigil, snapshot, t, fmt } = ctx;
  const [view, setView] = useState<View>(start ?? "home");
  const [ago, setAgo] = useState<number>(0);
  const [err, setErr] = useState<string | null>(null);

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
    // A slow save (WebKit IndexedDB) must not close a sheet the caregiver opened after this tap: only leave the view
    // the log came from.
    setView((v) => (v === from ? "home" : v));
  };
  const tap = (type: string): void => {
    const def = defOf(ctx, type);
    if (def && def.fields.length > 0) setView({ sheet: type });
    else void log(type);
  };
  const btn = (type: string, size?: "secondary") => {
    const def = defOf(ctx, type);
    return def ? <LogButton key={type} def={def} t={t} {...(size ? { size } : {})} onLog={() => tap(type)} /> : null;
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
    return (
      <div class="wh-home">
        {error}
        {when}
        {view.sheet === "wh.feed_bottle" ? (
          <BottleSheet ctx={ctx} onSubmit={(d) => void log(def.type, d)} onCancel={() => setView("home")} />
        ) : view.sheet === "wh.temp" ? (
          <TempSheet ctx={ctx} onSubmit={(d) => void log(def.type, d)} onCancel={() => setView("home")} />
        ) : (
          <LogSheet def={def} t={t} onSubmit={(d) => void log(def.type, d)} onCancel={() => setView("home")} />
        )}
      </div>
    );
  }

  if (view === "more") {
    const cry = citedBlocks.find((b) => b.use === "crying_peak" && b.enabled && b.citation !== null);
    const coping = citedBlocks.filter((b) => b.use === "coping" && b.enabled);
    const cutoff = snapshot.now - 24 * MS_PER_HOUR;
    const cries = snapshot.events.filter((e) => e.type === CRY && e.occurredAt >= cutoff).length;
    return (
      <div class="wh-home">
        {error}
        {when}
        <section class="vk-panel">
          <h2>{t("wh.more.title")}</h2>
          <p class="wh-cap">{t("wh.grp.feed")}</p>
          <div class="wh-more">{btn("wh.feed_end", "secondary")}</div>
          <p class="wh-cap">{t("wh.grp.sleep")}</p>
          <div class="wh-more">{btn("wh.sleep_end", "secondary")}</div>
          <p class="wh-cap">{t("wh.grp.cry")}</p>
          <div class="wh-more">
            {btn("wh.cry_start", "secondary")}
            {btn("wh.cry_end", "secondary")}
          </div>
          <p class="wh-note">{t("wh.cry.count", { n: fmt.number(cries) })}</p>
          {cry ? <Cited block={cry} t={t} /> : null}
          <div>
            <p class="wh-cap">{t("wh.cb.coping_title")}</p>
            {coping.map((b) => <Cited key={b.id} block={b} t={t} />)}
          </div>
          <BirthDate ctx={ctx} />
          <p class="wh-cap">{t("wh.grp.temp")}</p>
          <div class="wh-more">{btn("wh.temp", "secondary")}</div>
          <p class="wh-cap">{t("wh.grp.medicine")}</p>
          <p class="wh-note">{t("wh.more.medicine_note")}</p>
          <button type="button" class="vk-btn" onClick={() => setView("home")}>
            {t("wh.nav.back")}
          </button>
        </section>
      </div>
    );
  }

  const running = runningFeed(snapshot.events);
  return (
    <div class="wh-home">
      {error}
      {when}
      <div class={`wh-actions${running !== null ? " wh-actions-run" : ""}`}>
        {/* QA-WH-G4 #4: while a breast feed runs, ending it is one tap on Home, not hidden under More. */}
        {running !== null ? btn("wh.feed_end") : null}
        <button type="button" class="vk-btn wh-morebtn" onClick={() => setView("more")}>
          {t("wh.home.moreLogs")}
        </button>
      </div>
      <div class="wh-bottom">
        <div class="wh-grid" role="group" aria-label={t("wh.home.since_feed")}>
          {btn("wh.feed_left")}
          {btn("wh.feed_right")}
          {btn("wh.feed_bottle")}
          {btn("wh.diaper_wet")}
          {btn("wh.diaper_dirty")}
          {btn("wh.sleep_start")}
        </div>
      </div>
    </div>
  );
}
