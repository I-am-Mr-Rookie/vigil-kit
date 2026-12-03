import { asDuration, asInstant, MS_PER_HOUR, MS_PER_MINUTE, type EventData, type ScreenContext } from "@vigil/core";
import { LogButton, LogSheet } from "@vigil/core/ui";
import { useState } from "preact/hooks";
import { citedBlocks } from "../data/citedBlocks.js";
import { latestOf, runningFeed } from "../domain/feed.js";
import { BirthDate } from "./Birth.js";
import { BottleSheet } from "./Bottle.js";
import { TempSheet } from "./Temp.js";
import { defOf, errText } from "./util.js";

const AGO = [0, 5, 15, 30] as const;
const DIAPER = new Set(["wh.diaper_wet", "wh.diaper_dirty"]);
const SLEEP = new Set(["wh.sleep_start", "wh.sleep_end"]);
const CRY = "wh.cry_start";

type View = "home" | "more" | { sheet: string };

export function Home(ctx: ScreenContext) {
  const { vigil, snapshot, t, fmt } = ctx;
  const [view, setView] = useState<View>("home");
  const [ago, setAgo] = useState<number>(0);
  const [err, setErr] = useState<string | null>(null);

  const log = async (type: string, data: EventData = {}): Promise<void> => {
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
    setView("home");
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
          {cry?.citation ? (
            <div>
              {cry.leadKey ? <p class="wh-note">{t(cry.leadKey)}</p> : null}
              <blockquote class="wh-quote" lang={cry.citation.quoteLang}>
                {cry.citation.quote}
              </blockquote>
              <p class="wh-note">
                <a href={cry.citation.url} rel="noopener noreferrer" target="_blank">
                  {cry.citation.sourceName}
                </a>
              </p>
            </div>
          ) : null}
          <div>
            <p class="wh-cap">{t("wh.cb.coping_title")}</p>
            {coping.map((b) =>
              b.citation ? (
                <div key={b.id}>
                  {b.leadKey ? <p class="wh-note">{t(b.leadKey)}</p> : null}
                  <blockquote class="wh-quote" lang={b.citation.quoteLang}>{b.citation.quote}</blockquote>
                  <p class="wh-note">
                    <a href={b.citation.url} rel="noopener noreferrer" target="_blank">{b.citation.sourceName}</a>
                  </p>
                </div>
              ) : null,
            )}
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

  const demoHref = typeof location !== "undefined" && !location.search.includes("demo") ? "?demo=1" : null;
  const running = runningFeed(snapshot.events);
  const since = (types: ReadonlySet<string>, key: string): string => {
    const e = latestOf(snapshot.events, types);
    return t(key, { d: e === null ? t("wh.status.none") : fmt.duration(asDuration(Math.max(0, snapshot.now - e.occurredAt))) });
  };
  return (
    <div class="wh-home">
      {error}
      <p class="wh-status">
        <span>{since(DIAPER, "wh.status.diaper")}</span>
        <span>{since(SLEEP, "wh.status.sleep")}</span>
      </p>
      {running !== null ? (
        <p class="wh-status">
          {t("wh.feed.running")} {fmt.absolute(running.occurredAt, vigil.clock.tzOffsetMin())}
        </p>
      ) : null}
      {demoHref !== null ? <a class="wh-demo-link" href={demoHref}>{t("wh.demo.link")}</a> : null}
      <div class="wh-bottom">
      {when}
      <div class="wh-grid">
        <p class="wh-cap" style={{ gridColumn: "1 / -1" }}>{t("wh.grp.feed")}</p>
        {btn("wh.feed_left")}
        {btn("wh.feed_right")}
        {btn("wh.feed_bottle")}
        <p class="wh-cap" style={{ gridColumn: "1 / 3" }}>{t("wh.grp.diaper")}</p>
        <p class="wh-cap">{t("wh.grp.sleep")}</p>
        {btn("wh.diaper_wet")}
        {btn("wh.diaper_dirty")}
        {btn("wh.sleep_start")}
        <button type="button" class="vk-btn" style={{ gridColumn: "1 / -1", marginTop: "6px" }} onClick={() => setView("more")}>
          {t("wh.home.more")}
        </button>
      </div>
      </div>
    </div>
  );
}
