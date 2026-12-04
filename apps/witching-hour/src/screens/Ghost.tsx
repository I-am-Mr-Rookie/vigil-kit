import { asDuration, MS_PER_MINUTE, type ScreenContext, type Translate } from "@vigil/core";
import { useEffect, useState } from "preact/hooks";
import { clock12, dialMarks } from "../domain/dial.js";
import { lastFeed, runningFeed } from "../domain/feed.js";
import { presenceNow } from "../domain/ghost.js";
import { Dial, Mobile } from "./Art.js";

const MS_PER_SECOND = 1000;
const SIDE: Readonly<Record<string, string>> = { "wh.feed_left": "wh.side.left", "wh.feed_right": "wh.side.right" };
const WHAT: Readonly<Record<string, string>> = { "wh.feed_left": "wh.type.feed_left", "wh.feed_right": "wh.type.feed_right", "wh.feed_bottle": "wh.type.feed_bottle" };

/** The feeds, diapers and sleep key under the number. The shapes (dot, diamond, band) carry the meaning as well as the colour. */
export function Legend(props: { t: Translate }) {
  const { t } = props;
  return (
    <div class="wh-legend">
      <span>
        <svg width="10" height="10" aria-hidden="true" focusable="false">
          <circle cx="5" cy="5" r="4.5" fill="var(--wh-feed)" />
        </svg>
        {t("wh.legend.feeds")}
      </span>
      <span>
        <svg width="10" height="10" aria-hidden="true" focusable="false">
          <rect x="1.8" y="1.8" width="6.4" height="6.4" rx="1.2" transform="rotate(45 5 5)" fill="var(--wh-diaper)" />
        </svg>
        {t("wh.legend.diapers")}
      </span>
      <span>
        <svg width="16" height="8" aria-hidden="true" focusable="false">
          <rect x="0" y="1" width="16" height="6" rx="3" fill="var(--wh-sleep)" />
        </svg>
        {t("wh.legend.sleep")}
      </span>
    </div>
  );
}

/** "2h 10m" with the units styled, or "12m 40s" for a running feed. Digits only; the units are the app's own letters. */
function Parts(props: { big: number; bigUnit: string; small: number; smallUnit: string; number: (n: number) => string }) {
  const { big, bigUnit, small, smallUnit, number } = props;
  return (
    <>
      {number(big)}
      <i>{bigUnit}</i>
      {number(small).padStart(2, "0")}
      <i>{smallUnit}</i>
    </>
  );
}

/**
 * The signature: the hero card (WH-REVISION 7). The mobile, the dial with the ghost, then the number block. The ghost never changes;
 * the time since the last feed drives only the glow behind it (R2.2), and a running feed holds it at its floor.
 */
export function Ghost(props: { ctx: ScreenContext }) {
  const { snapshot, t, fmt, vigil } = props.ctx;
  const tz = vigil.clock.tzOffsetMin();
  // The timers tick once a second from the injected clock (UI2-WH2): the snapshot time only changes when the log does.
  const [tickNow, setTickNow] = useState<number>(() => vigil.clock.now());
  useEffect(() => {
    const id = setInterval(() => setTickNow(vigil.clock.now()), MS_PER_SECOND);
    return () => clearInterval(id);
  }, [vigil]);
  const now = Math.max(tickNow, snapshot.now);
  const feed = lastFeed(snapshot.events);
  const elapsed = feed === null ? null : Math.max(0, now - feed.occurredAt);
  const running = runningFeed(snapshot.events);
  const presence = presenceNow(elapsed, running !== null);
  const marks = dialMarks(snapshot.events, now, tz);

  let caps: string;
  let big;
  let l2: string | null;
  let label: string;
  if (running !== null) {
    const ms = Math.max(0, now - running.occurredAt);
    const m = Math.floor(ms / MS_PER_MINUTE);
    const s = Math.floor((ms % MS_PER_MINUTE) / MS_PER_SECOND);
    const side = t(SIDE[running.type] ?? "wh.side.left");
    caps = `${t("wh.feed.running")} · ${side}`;
    big = <Parts big={m} bigUnit="m" small={s} smallUnit="s" number={fmt.number} />;
    l2 = t("wh.night.started", { time: clock12(running.occurredAt, tz) });
    label = `${caps}: ${fmt.duration(asDuration(ms))}`;
  } else if (feed !== null && elapsed !== null) {
    const totalMin = Math.floor(elapsed / MS_PER_MINUTE);
    const h = Math.floor(totalMin / 60);
    caps = t("wh.home.since_feed");
    big =
      h > 0 ? (
        <Parts big={h} bigUnit="h" small={totalMin % 60} smallUnit="m" number={fmt.number} />
      ) : (
        <>
          {fmt.number(totalMin)}
          <i>m</i>
        </>
      );
    l2 = t("wh.night.at", { what: t(WHAT[feed.type] ?? "wh.type.feed_bottle"), when: clock12(feed.occurredAt, tz) });
    label = `${caps}: ${fmt.duration(asDuration(elapsed))}`;
  } else {
    caps = t("wh.home.since_feed");
    big = t("wh.timer.none");
    l2 = null;
    label = `${caps}: ${t("wh.home.no_feed")}`;
  }
  const empty = running === null && feed === null;
  return (
    <section class="wh-hero" aria-label={t("wh.home.since_feed")}>
      <Mobile />
      <Dial marks={marks} presence={presence} gid="wh-glow-tonight" />
      <div class="wh-hero-text" role="timer" aria-label={label}>
        <div class={`wh-caps${running !== null ? " wh-caps-feed" : ""}`}>{caps}</div>
        <div class={`wh-big${empty ? " wh-big-empty" : ""}`}>{big}</div>
        {l2 !== null ? <div class="wh-l2">{l2}</div> : null}
      </div>
      {running === null ? <Legend t={t} /> : null}
    </section>
  );
}
