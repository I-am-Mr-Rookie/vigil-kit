import { asDuration, type ScreenContext } from "@vigil/core";
import { glyphs } from "../glyphs/index.js";
import { ghostPresence } from "../domain/ghost.js";
import { lastFeed, latestOf, runningFeed } from "../domain/feed.js";

const SIZE = 120;
const DIAPER = new Set(["wh.diaper_wet", "wh.diaper_dirty"]);
const SLEEP = new Set(["wh.sleep_start", "wh.sleep_end"]);

/**
 * The signature. The ghost grows clearer (opacity, glow, size) as time since the last feed grows,
 * with the time as plain text beside it. Visual only: no colour shift, no clinical threshold.
 * The card also holds the other "time since" facts, so everything you read sits together and the log
 * buttons sit together at the bottom. Slow float is CSS and is off under reduced motion.
 */
export function Ghost(props: { ctx: ScreenContext }) {
  const { snapshot, t, fmt } = props.ctx;
  const feed = lastFeed(snapshot.events);
  const elapsed = feed === null ? null : Math.max(0, snapshot.now - feed.occurredAt);
  const p = ghostPresence(elapsed);
  const running = runningFeed(snapshot.events);
  const since = (types: ReadonlySet<string>, key: string): string => {
    const e = latestOf(snapshot.events, types);
    return t(key, { d: e === null ? t("wh.status.none") : fmt.duration(asDuration(Math.max(0, snapshot.now - e.occurredAt))) });
  };
  const demoHref = typeof location !== "undefined" && !location.search.includes("demo") ? "?demo=1" : null;
  return (
    <section class={`wh-hero${elapsed === null ? " wh-hero-empty" : ""}`} aria-label={t("wh.home.since_feed")}>
      <div class="wh-hero-main">
        <svg
          class="wh-ghost"
          role="img"
          aria-label={t("wh.signature.alt")}
          viewBox="0 0 24 24"
          width={SIZE}
          height={SIZE}
          style={{ opacity: p, transform: `scale(${0.85 + 0.15 * p})`, filter: `drop-shadow(0 0 ${Math.round(4 + 16 * p)}px var(--vk-accent))` }}
        >
          <path d={glyphs["ghost"] ?? ""} fill="currentColor" fillRule="evenodd" />
        </svg>
        <div class="wh-hero-text" role="timer" aria-label={`${t("wh.home.since_feed")}: ${elapsed === null ? t("wh.home.no_feed") : fmt.duration(asDuration(elapsed))}`}>
          <div class="wh-hero-label">{t("wh.home.since_feed")}</div>
          <div class="wh-hero-time">{elapsed === null ? t("wh.timer.none") : fmt.duration(asDuration(elapsed))}</div>
        </div>
      </div>
      <p class="wh-status">
        {running !== null ? (
          <span class="wh-running">{t("wh.feed.running")}</span>
        ) : null}
        <span>{since(DIAPER, "wh.status.diaper")}</span>
        <span>{since(SLEEP, "wh.status.sleep")}</span>
      </p>
      {demoHref !== null ? <a class="wh-demo-link" href={demoHref}>{t("wh.demo.link")}</a> : null}
    </section>
  );
}
