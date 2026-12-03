// Dengue Vigil Today drawings and blocks (DV-REVISION 4 and 5): Bati the clay prodip, the watch ring, the hero card, the
// watch card with its timeline, the seven-day strip and the Log now tiles. Hand-written inline SVG, no library. They draw
// the pure Today view model (logic/today.ts): no colour, size or shape here depends on the 24 h or 48 h marks.
// Bati and the timeline are decorative (aria-hidden); the ring label and the elapsed text carry the meaning.
// Animation lives in appCss.ts and stops under reduced motion.
import { useEffect, useState } from "preact/hooks";
import type { ComponentChildren } from "preact";
import { effectiveEvents, type Formatter, type Lang, type ScreenContext, type Translate, type VigilEvent } from "@vigil/core";
import { ChoiceRow, Digits, LogSheet, type ControlOption } from "@vigil/core/ui";
import { CITATIONS } from "../data/citations.js";
import { INTERVAL_CHOICES_MIN, MS_PER_HOUR, RING } from "../data/constants.js";
import { EVENT_TYPES } from "../events/eventTypes.js";
import { DV_GLYPHS } from "../glyphs.js";
import { clock12, stripCells, weekdayShort, dayOfWeek } from "../logic/clock.js";
import { batiSize, timelineView, type BatiState, type TodayView } from "../logic/today.js";
import type { ThemeMode } from "../tokens.js";
import { logNow } from "./common.js";

const DAY_THEME_ID = "dengue-vigil-day";
const modeNow = (): ThemeMode => (document.documentElement.dataset["vkTheme"] === DAY_THEME_ID ? "day" : "night");

/** The theme in use (applyTheme sets data-vk-theme on <html>), kept in step when it changes. */
export function useThemeMode(): ThemeMode {
  const [mode, setMode] = useState<ThemeMode>(modeNow);
  useEffect(() => {
    const sync = (): void => setMode(modeNow());
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-vk-theme"] });
    return () => mo.disconnect();
  }, []);
  return mode;
}

const NARROW = "(max-width: 379.98px)";
/** True at 360 px wide and below, where the ring, the lines and the hero are drawn smaller. */
export function useNarrow(): boolean {
  const q = (): boolean => typeof matchMedia === "function" && matchMedia(NARROW).matches;
  const [narrow, setNarrow] = useState<boolean>(q);
  useEffect(() => {
    if (typeof matchMedia !== "function") return undefined;
    const m = matchMedia(NARROW);
    const on = (): void => setNarrow(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return narrow;
}

/** A 24 grid line icon from the app glyph set, in currentColor. Decorative. */
export function G(props: { id: string; size?: number; class?: string }) {
  const s = props.size ?? 22;
  return (
    <svg class={props.class} viewBox="0 0 24 24" width={s} height={s} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d={DV_GLYPHS[props.id] ?? ""} />
    </svg>
  );
}

const CIRC = 2 * Math.PI * RING.r;

/** The watch ring: a track, the arc of the caregiver's own check interval in ink, and the Spark (day only) at its tip. */
export function WatchRing(props: { view: TodayView; label: string | null; children?: ComponentChildren }) {
  const { view } = props;
  const { cx, cy, r, stroke } = RING;
  const arc = view.arc !== null && view.arc > 0 ? view.arc : null;
  const labelled = props.label !== null && view.arc !== null;
  return (
    <div class="dv-ringwrap">
      <svg
        class="dv-ring"
        viewBox="0 0 200 200"
        role={labelled ? "img" : undefined}
        aria-label={labelled ? (props.label ?? undefined) : undefined}
        aria-hidden={labelled ? undefined : "true"}
        focusable="false"
      >
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--dv-track)" stroke-width={stroke} />
        {arc === null ? null : (
          <circle
            class="dv-ring-arc"
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="var(--dv-text)"
            stroke-width={stroke}
            stroke-linecap="round"
            stroke-dasharray={`${CIRC} ${CIRC}`}
            stroke-dashoffset={CIRC * (1 - arc)}
            transform={`rotate(-90 ${cx} ${cy})`}
            style={`--dv-circ:${CIRC}`}
          />
        )}
        {view.spark === null || arc === null ? null : <circle class="dv-spark" cx={view.spark.x} cy={view.spark.y} r="5.5" fill="var(--dv-flame)" />}
      </svg>
      {props.children}
    </div>
  );
}

/**
 * Bati, a clay prodip, viewBox 120 x 120 (assets/dv/bati-*.svg): lit, dozing before the watch, or holding the clinic
 * card when a check is due. Fills use only ink, cut, flame and flameCore. Never changes with elapsed time. Decorative.
 */
export function Bati(props: { state: BatiState; class?: string; size?: number }) {
  const lit = props.state !== "dozing";
  return (
    <svg class={props.class ?? "dv-bati"} viewBox="0 0 120 120" width={props.size} height={props.size} aria-hidden="true" focusable="false" data-state={props.state}>
      {lit ? <circle class="dv-glow" cx="100" cy="35" r="21" fill="var(--dv-flame)" opacity=".16" /> : null}
      <g class={lit ? "dv-flame" : "dv-flame dv-flame-doze"}>
        {lit ? (
          <>
            <path d="M100 13 C109.5 26 112.5 39 100 52 C87.5 39 90.5 26 100 13Z" fill="var(--dv-flame)" />
            <path d="M100 30 C104.5 36 105.5 42 100 48.5 C94.5 42 95.5 36 100 30Z" fill="var(--dv-flame-core)" />
          </>
        ) : (
          <path d="M100 37 C104.5 43 105.5 48 100 53 C94.5 48 95.5 43 100 37Z" fill="var(--dv-flame)" />
        )}
      </g>
      <path d="M96.5 58 L100 50.5" stroke="var(--dv-text)" stroke-width="3.4" stroke-linecap="round" />
      <path d="M8 58 C9 90 35 104 60 104 C85 104 101 86 110 53 C82 66 40 69 8 58Z" fill="var(--dv-text)" />
      <path d="M45 101 H75 L71 114 H49Z" fill="var(--dv-text)" />
      <path d="M19 66.5 C43 75 79 74 100 62.5" fill="none" stroke="var(--dv-cut)" stroke-width="2.8" stroke-linecap="round" />
      <path d="M67 92 h0.01 M76 88 h0.01 M84 82.5 h0.01" stroke="var(--dv-cut)" stroke-width="3.6" stroke-linecap="round" />
      <path d={lit ? "M40 85 q7.5 -7 15 0" : "M40 83 q7.5 6 15 0"} fill="none" stroke="var(--dv-cut)" stroke-width="3.2" stroke-linecap="round" />
      {props.state === "holding" ? (
        <g transform="rotate(-14 22 58)">
          <rect x="5" y="33" width="32" height="42" rx="5" fill="var(--dv-cut)" stroke="var(--dv-text)" stroke-width="3.2" />
          <path d="M12 45h18M12 53h18M12 61h11" stroke="var(--dv-text)" stroke-width="2.8" stroke-linecap="round" />
        </g>
      ) : null}
    </svg>
  );
}

/** "30 min", "60 min", "2 h", "3 h", "4 h": whole hours from 60 min up are shown in hours. */
export function intervalOptions(t: Translate, fmt: Formatter): ControlOption<number>[] {
  return INTERVAL_CHOICES_MIN.map((m) => ({
    id: m,
    label: m > 60 && m % 60 === 0 ? `${fmt.number(m / 60)} ${t("core.unit.h")}` : `${fmt.number(m)} ${t("core.unit.min")}`,
  }));
}

/** The interval chips: none selected until the caregiver picks (dengue-vigil R3.4). */
export function IntervalChoice(props: { t: Translate; fmt: Formatter; valueMin: number | null; onChoose: (min: number) => void }) {
  return (
    <ChoiceRow
      class="dv-interval"
      label={`${props.t("dv.check.interval")} (${props.t("dv.check.fromLabel")})`}
      options={intervalOptions(props.t, props.fmt)}
      value={props.valueMin}
      onChange={props.onChoose}
    />
  );
}

/**
 * The hero card: ring with Bati, one or two lines, the interval chips when none is chosen, and the primary button.
 * Before the watch, `before` is the "The fever has come down" action; with a watch the button opens the check.
 */
export function TodayHero(props: {
  view: TodayView;
  t: Translate;
  fmt: Formatter;
  lang: Lang;
  tzOffsetMin: number;
  onChoose: (min: number) => void;
  onCheck: () => void;
  before: ComponentChildren;
}) {
  const { view, t, fmt } = props;
  const narrow = useNarrow();
  const [editing, setEditing] = useState(false);
  const changeable = view.phase !== "before" && view.phase !== "open-no-interval" && view.intervalMin !== null;
  const size = batiSize(narrow ? "ringNarrow" : "ring").w;
  const ringLabel = view.arc === null || view.intervalMin === null ? null : t("dv.ring.label", { n: fmt.number(view.minutesPassed ?? 0), m: fmt.number(view.intervalMin) });
  const n = view.intervalMin === null ? "" : fmt.number(view.intervalMin);
  const lastTime = view.lastCompleteCheckAt === null ? "" : clock12(view.lastCompleteCheckAt, props.tzOffsetMin, props.lang, fmt);
  let line1: ComponentChildren = null;
  let line2: string | null = null;
  if (view.phase === "before") line2 = t("dv.watch.notStarted");
  else if (view.phase === "open-no-interval") {
    line2 = t("dv.watch.chooseInterval");
    if (view.lastCompleteCheckAt === null) line1 = t("dv.watch.firstCheck");
  } else {
    const next = fmt.number(view.nextCheckMin ?? 0);
    line2 =
      view.lastCompleteCheckAt !== null
        ? t(narrow ? "dv.today.lastShort" : "dv.today.lastCheckLine", { time: lastTime, n })
        : t("dv.today.everyLine", { n });
    line1 =
      view.phase === "due" ? (
        <>
          <G id="warn" size={18} class="dv-due-mark" />
          {t("dv.check.prompt")}
        </>
      ) : view.lastCompleteCheckAt === null ? (
        t("dv.watch.firstCheck")
      ) : (
        t(narrow ? "dv.today.nextShort" : "dv.today.nextCheck", { n: next })
      );
  }
  return (
    <section class="dv-hero" data-phase={view.phase} aria-label={t("dv.watch.title")}>
      <WatchRing view={view} label={ringLabel}>
        <Bati state={view.bati} class="dv-ring-bati" size={size} />
      </WatchRing>
      {line1 === null ? null : changeable ? (
        <button type="button" class="dv-hero-1" aria-expanded={editing} onClick={() => setEditing(!editing)}>
          {line1}
        </button>
      ) : (
        <p class="dv-hero-1">{line1}</p>
      )}
      {line2 === null ? null : changeable ? (
        <button type="button" class="dv-hero-2" aria-expanded={editing} onClick={() => setEditing(!editing)}>
          {line2}
        </button>
      ) : (
        <p class="dv-hero-2">{line2}</p>
      )}
      {view.phase === "open-no-interval" ? <IntervalChoice t={t} fmt={fmt} valueMin={null} onChoose={props.onChoose} /> : null}
      {changeable && editing ? (
        <IntervalChoice
          t={t}
          fmt={fmt}
          valueMin={view.intervalMin}
          onChoose={(min) => {
            props.onChoose(min);
            setEditing(false);
          }}
        />
      ) : null}
      <div class="dv-hero-act">
        {view.phase === "before" ? (
          props.before
        ) : (
          <button type="button" class="dv-primary" onClick={props.onCheck}>
            <G id="check" size={20} />
            {t("dv.today.checkNow")}
          </button>
        )}
      </div>
    </section>
  );
}

/** The watch card: elapsed time, when the fever came down, the timeline and the window line (when its quote is verified). */
export function WatchCard(props: { view: TodayView; t: Translate; fmt: Formatter; lang: Lang; tzOffsetMin: number }) {
  const { view, t, fmt } = props;
  if (view.elapsedMs === null || view.openedAt === null) return null;
  const totalMin = Math.floor(view.elapsedMs / 60_000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  const tl = timelineView(view.elapsedMs / MS_PER_HOUR, (id) => CITATIONS[id]?.verified === true);
  const since = t("dv.today.since", {
    weekday: weekdayShort(props.lang, dayOfWeek(view.openedAt, props.tzOffsetMin)),
    time: clock12(view.openedAt, props.tzOffsetMin, props.lang, fmt),
  });
  const pct = (v: number): string => `${(v * 100).toFixed(2)}%`;
  return (
    <section class="dv-wcard" aria-labelledby="dv-watch-title">
      <h2 id="dv-watch-title" class="dv-sec">
        {t("dv.watch.title")}
      </h2>
      <div class="dv-wbox">
        <p class="dv-grey">{t("dv.watch.elapsed")}</p>
        <p class="dv-big" aria-live="off">
          <Digits text={fmt.number(h)} />
          <span class="dv-unit">{t("dv.unit.hShort")}</span> <Digits text={fmt.number(m)} />
          <span class="dv-unit">{t("dv.unit.mShort")}</span>
        </p>
        <p class="dv-grey">{since}</p>
        <div class="dv-tl" aria-hidden="true" data-quote={tl.quoteId}>
          <span class="dv-tl-track" />
          <span class="dv-tl-fill" style={`width:${pct(tl.now)}`} />
          {tl.m24 === null || tl.m48 === null ? null : (
            <>
              <span class="dv-tl-tick" style={`left:${pct(tl.m24)}`} />
              <span class="dv-tl-tick" style={`left:${pct(tl.m48)}`} />
              <span class="dv-tl-label" style={`left:${pct(tl.m24)}`}>
                {t("dv.today.hours")}
              </span>
              <span class="dv-tl-label" style={`left:${pct(tl.m48)}`}>
                {t("dv.today.hours48")}
              </span>
            </>
          )}
          <span class="dv-tl-now" style={`left:${pct(tl.now)}`} />
        </div>
        {tl.label ? <p class="dv-window">{t("dv.today.window")}</p> : null}
        {view.elapsedMs < 48 * MS_PER_HOUR ? <p class="dv-marker dv-keep">{t("dv.watch.keep")}</p> : null}
        {tl.label && view.elapsedMs >= 24 * MS_PER_HOUR ? (
          <p class="dv-marker">
            <span class="dv-diamond" aria-hidden="true" />
            {t("dv.watch.marker24")}
          </p>
        ) : null}
        {tl.label && view.elapsedMs >= 48 * MS_PER_HOUR ? (
          <p class="dv-marker">
            <span class="dv-diamond" aria-hidden="true" />
            {t("dv.watch.marker48")}
          </p>
        ) : null}
      </div>
    </section>
  );
}

/** Seven days: past days get a dot, today an outline. Shape and a hidden word, never colour alone. */
export function DayStrip(props: { day: number; startAt: number; tzOffsetMin: number; lang: Lang; t: Translate; fmt: Formatter }) {
  const { t } = props;
  return (
    <ol class="dv-strip" aria-label={t("dv.home.timeline")}>
      {stripCells(props.day, props.startAt, props.tzOffsetMin, props.lang).map((c) => (
        <li key={c.n} class={`dv-cell dv-cell-${c.kind}`} aria-current={c.kind === "today" ? "date" : undefined}>
          <span class="dv-wd">{c.weekday}</span>
          <span class="dv-dn">{props.fmt.number(c.n)}</span>
          {c.kind === "past" ? <span class="dv-dot" aria-hidden="true" /> : null}
          <span class="vk-sr">{c.kind === "past" ? t("dv.day.past") : c.kind === "today" ? t("dv.day.today") : t("dv.day.later")}</span>
        </li>
      ))}
    </ol>
  );
}

interface Tile {
  readonly id: string;
  readonly glyph: string;
  readonly name: string;
  readonly lines: readonly string[];
  readonly onPress: () => void;
}

/** Log now: one row of tiles that scrolls sideways. Urine and vomit log with one tap; temperature opens its sheet. */
export function LogNowTiles(props: { ctx: ScreenContext; watching: boolean; tzOffsetMin: number }) {
  const { ctx } = props;
  const { t, fmt, lang } = ctx;
  const [sheet, setSheet] = useState(false);
  const now = ctx.snapshot.now;
  const events: readonly VigilEvent[] = effectiveEvents(ctx.snapshot.events);
  const last = (type: string): VigilEvent | undefined => events.filter((e) => e.type === type && e.occurredAt <= now).pop();
  const urine = last("urine");
  const temp = last("temperature");
  const vomit6 = events.filter((e) => e.type === "vomit" && e.occurredAt <= now && now - e.occurredAt <= 6 * MS_PER_HOUR).length;
  const tempDef = EVENT_TYPES.find((d) => d.type === "temperature");
  const tempLines: string[] = [];
  if (temp !== undefined) {
    const v = Number(temp.data["value"]);
    if (Number.isFinite(v)) tempLines.push(`${fmt.number(Math.round(v) / 10)} \u00B0${String(temp.data["unit"] ?? "C")}`);
    tempLines.push(clock12(temp.occurredAt, props.tzOffsetMin, lang, fmt));
  }
  const tUrine: Tile = {
    id: "urine",
    glyph: "droplet",
    name: t("dv.log.urine"),
    lines: [urine ? fmt.relative(urine.occurredAt, now) : t("dv.urine.since")],
    onPress: () => void logNow(ctx, "urine"),
  };
  const tTemp: Tile = { id: "temperature", glyph: "thermometer", name: t("dv.log.temperature"), lines: tempLines, onPress: () => setSheet(true) };
  const tiles: Tile[] = props.watching
    ? [
        tUrine,
        { id: "vomit", glyph: "bowl", name: t("dv.log.vomit"), lines: [t("dv.vomit.count6h", { n: fmt.number(vomit6) })], onPress: () => void logNow(ctx, "vomit", { blood: false }) },
        tTemp,
        { id: "meds", glyph: "capsule", name: t("dv.med.title"), lines: [], onPress: () => ctx.go?.("meds") },
        { id: "card", glyph: "card", name: t("dv.card.title"), lines: [], onPress: () => ctx.go?.("card") },
      ]
    : [tTemp, tUrine];
  return (
    <section class="dv-lognow" aria-labelledby="dv-lognow-title">
      <h2 id="dv-lognow-title" class="dv-sec">
        {t("dv.home.actions")}
      </h2>
      {tempDef && sheet ? (
        <LogSheet def={tempDef} t={t} onCancel={() => setSheet(false)} onSubmit={(data) => void logNow(ctx, "temperature", data).then(() => setSheet(false))} />
      ) : null}
      <div class="dv-tiles">
        {tiles.map((x) => (
          <button key={x.id} type="button" class="dv-logtile" data-tile={x.id} onClick={x.onPress}>
            <span class="dv-logtile-ico">
              <G id={x.glyph} size={24} />
            </span>
            <span class="dv-logtile-name">{x.name}</span>
            {x.lines.map((l) => (
              <span key={l} class="dv-logtile-val">
                {l}
              </span>
            ))}
          </button>
        ))}
      </div>
    </section>
  );
}
