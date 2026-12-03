import {
  asInstant,
  MS_PER_MINUTE,
  type DoseCheck,
  type EventData,
  type LogError,
  type MedicinePlan,
  type ScreenContext,
  type ScreenRegistry,
  type Translate,
  type VigilEvent,
} from "@vigil/core";
import { About, LogButton, LogSheet, Timer, UndoBar } from "@vigil/core/ui";
import { useState } from "preact/hooks";
import { glyphs } from "../glyphs/index.js";
import { ghostPresence } from "../domain/ghost.js";
import { lastFeed, latestOf, runningFeed } from "../domain/feed.js";
import { handoffLines } from "../domain/handoffLines.js";

const AGO = [0, 5, 15, 30] as const;
const QUICK = ["wh.feed_left", "wh.feed_right", "wh.feed_bottle", "wh.diaper_wet", "wh.diaper_dirty", "wh.sleep_start"] as const;
const MORE = ["wh.feed_end", "wh.sleep_end", "wh.cry_start", "wh.cry_end", "wh.temp"] as const;
const DIAPER = new Set(["wh.diaper_wet", "wh.diaper_dirty"]);
const SLEEP = new Set(["wh.sleep_start", "wh.sleep_end"]);
const INPUT = { display: "block", width: "100%", minHeight: "48px", padding: "0 10px", font: "inherit", color: "var(--vk-text)", background: "var(--vk-surface)", border: "2px solid var(--vk-border)", borderRadius: "var(--vk-radius)" } as const;
const defOf = (ctx: ScreenContext, type: string) => ctx.vigil.config.eventTypes.find((d) => d.type === type);

export function errText(t: Translate, e: LogError): string {
  switch (e.code) {
    case "future":
      return t("wh.err.future");
    case "invalid":
      return t("wh.err.invalid");
    case "storage":
      return t("wh.err.storage");
    default:
      return t("wh.err.generic");
  }
}

/** Ghost: opacity from time since the last feed. Shape is the cue, not color. */
function Ghost(props: { ctx: ScreenContext }) {
  const { snapshot, t } = props.ctx;
  const feed = lastFeed(snapshot.events);
  const opacity = ghostPresence(feed === null ? null : snapshot.now - feed.occurredAt);
  return (
    <svg
      role="img"
      aria-label={t("wh.signature.alt")}
      viewBox="0 0 24 24"
      width="64"
      height="64"
      style={{ opacity, filter: "drop-shadow(0 0 6px #E8913A)", display: "block", margin: "0 auto" }}
    >
      <path d={glyphs["ghost"] ?? ""} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

type View = "home" | "night" | "medicine" | "handoff" | "about" | "more" | { sheet: string };

function Nav(props: { t: Translate; go: (v: View) => void }) {
  const { t, go } = props;
  return (
    <nav class="vk-row" aria-label="Main" style={{ flexWrap: "nowrap", gap: "6px" }}>
      {(["home", "night", "medicine", "handoff", "about"] as const).map((v) => (
        <button key={v} type="button" class="vk-btn" style={{ padding: "0 4px", minWidth: 0, fontSize: "14px", flex: "1 1 0" }} onClick={() => go(v)}>
          {t(v === "night" ? "wh.tab.night" : `wh.nav.${v}`)}
        </button>
      ))}
    </nav>
  );
}

function Main(ctx: ScreenContext) {
  const { vigil, snapshot, t, fmt } = ctx;
  const watchId = snapshot.watch.id;
  const [view, setView] = useState<View>("home");
  const [ago, setAgo] = useState<number>(0);
  const [err, setErr] = useState<string | null>(null);
  const [last, setLast] = useState<VigilEvent | null>(null);
  const go = (v: View): void => {
    setErr(null);
    setView(v);
  };

  const log = async (type: string, data: EventData = {}): Promise<void> => {
    setErr(null);
    const r = await vigil.log({
      watchId,
      type,
      data,
      ...(ago > 0 ? { occurredAt: asInstant(snapshot.now - ago * MS_PER_MINUTE) } : {}),
    });
    if (!r.ok) return setErr(errText(t, r.error));
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(40);
    setLast(r.value);
    setAgo(0);
    setView("home");
  };
  const quick = (type: string): void => {
    const def = defOf(ctx, type);
    if (def && def.fields.length > 0) setView({ sheet: type });
    else void log(type);
  };

  const body = (() => {
    if (typeof view === "object") {
      const def = defOf(ctx, view.sheet);
      return def ? (
        <LogSheet def={def} t={t} onSubmit={(d) => void log(def.type, d)} onCancel={() => go("home")} />
      ) : null;
    }
    switch (view) {
      case "about":
        return <About config={vigil.config.firstRun} t={t} onClose={() => go("home")} />;
      case "night":
        return <Night ctx={ctx} setErr={setErr} />;
      case "medicine":
        return <Medicine ctx={ctx} />;
      case "handoff":
        return <Handoff ctx={ctx} />;
      case "more":
        return (
          <section class="vk-panel">
            <h2>{t("wh.more.title")}</h2>
            <div class="vk-row vk-wrap">
              {MORE.map((type) => {
                const def = defOf(ctx, type);
                return def ? <LogButton key={type} def={def} t={t} size="secondary" onLog={() => quick(type)} /> : null;
              })}
            </div>
          </section>
        );
      default:
        return null;
    }
  })();

  const feed = lastFeed(snapshot.events);
  const diaper = latestOf(snapshot.events, DIAPER);
  const sleep = latestOf(snapshot.events, SLEEP);
  const running = runningFeed(snapshot.events);
  const timer = (e: VigilEvent | null, key: string) =>
    e === null ? (
      <p class="vk-dim">
        {t(key)}: {t("wh.timer.none")}
      </p>
    ) : (
      <Timer since={e.occurredAt} now={snapshot.now} label={t(key)} fmt={fmt} tone="calm" shape="bar" />
    );

  return (
    <div>
      <Nav t={t} go={go} />
      {err !== null ? <p role="alert">{err}</p> : null}
      {body}
      {view === "home" ? (
        <section aria-label={t("app.title")}>
          {timer(feed, "wh.home.since_feed")}
          {running !== null ? (
            <p class="vk-dim">
              {t("wh.feed.running")} {fmt.absolute(running.occurredAt, vigil.clock.tzOffsetMin())}
            </p>
          ) : null}
          {timer(diaper, "wh.home.since_diaper")}
          {timer(sleep, "wh.home.since_sleep")}
          <fieldset class="vk-field">
            <legend>{t("wh.when.label")}</legend>
            <div class="vk-row vk-wrap">
              {AGO.map((m) => (
                <button key={m} type="button" class="vk-btn" aria-pressed={ago === m} onClick={() => setAgo(m)}>
                  {t(`wh.when.${m === 0 ? "now" : String(m)}`)}
                </button>
              ))}
            </div>
          </fieldset>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            {QUICK.map((type) => {
              const def = defOf(ctx, type);
              return def ? <LogButton key={type} def={def} t={t} onLog={() => quick(type)} /> : null;
            })}
          </div>
          <button type="button" class="vk-btn" onClick={() => go("more")}>
            {t("wh.home.more")}
          </button>
          {last !== null ? <UndoBar event={last} t={t} onExpire={() => setLast(null)} onUndo={(e) => void vigil.undo(e.id).then(() => setLast(null))} /> : null}
        </section>
      ) : null}
    </div>
  );
}

function Night(props: { ctx: ScreenContext; setErr: (s: string | null) => void }) {
  const { vigil, snapshot, t, fmt } = props.ctx;
  const tz = vigil.clock.tzOffsetMin();
  const rows = snapshot.events
    .filter((e) => e.type.startsWith("wh.") || e.type === "core.dose")
    .slice()
    .reverse()
    .slice(0, 50);
  const name = (e: VigilEvent): string => {
    if (e.type === "core.dose") return snapshot.plans.find((p) => p.planId === e.data["planId"])?.name ?? t("wh.plan.title");
    const def = defOf(props.ctx, e.type);
    return def ? t(def.labelKey) : e.type;
  };
  return (
    <section class="vk-panel">
      <h2>{t("wh.night.title")}</h2>
      {rows.length === 0 ? <p>{t("wh.night.empty")}</p> : null}
      <ul>
        {rows.map((e) => (
          <li key={e.id}>
            {t("wh.night.at", { what: name(e), when: fmt.absolute(e.occurredAt, tz) })}{" "}
            <button type="button" class="vk-btn" onClick={() => void vigil.undo(e.id).then((r) => !r.ok && props.setErr(errText(t, r.error)))}>
              {t("core.undo.undo")}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Handoff(props: { ctx: ScreenContext }) {
  const { vigil, snapshot, t, fmt } = props.ctx;
  const [copied, setCopied] = useState(false);
  const lines = handoffLines(snapshot, fmt, t, vigil.clock.tzOffsetMin());
  return (
    <section class="vk-panel">
      <h2>{t("wh.handoff.title")}</h2>
      {lines.length === 0 ? <p>{t("wh.handoff.empty")}</p> : null}
      <ul>
        {lines.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ul>
      <button
        type="button"
        class="vk-btn"
        onClick={() => void navigator.clipboard.writeText(lines.join("\n")).then(() => setCopied(true))}
      >
        {t("wh.handoff.copy")}
      </button>
      {copied ? <p role="status">{t("wh.handoff.copied")}</p> : null}
    </section>
  );
}

function PlanForm(props: { ctx: ScreenContext }) {
  const { vigil, snapshot, t } = props.ctx;
  // No defaults: every box starts empty.
  const [name, setName] = useState("");
  const [gap, setGap] = useState("");
  const [max, setMax] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const save = async (): Promise<void> => {
    const g = Number(gap);
    const m = Number(max);
    if (name.trim() === "" || !/^\d+$/.test(gap) || !/^\d+$/.test(max) || g < 1 || m < 1) return setMsg(t("wh.plan.bad"));
    const r = await vigil.savePlan(snapshot.watch.id, { name, minGapMin: g, maxPer24h: m });
    if (!r.ok) return setMsg(errText(t, r.error));
    setMsg(null);
    setName("");
    setGap("");
    setMax("");
  };
  const box = (label: string, value: string, set: (v: string) => void, numeric: boolean) => (
    <label class="vk-field" style={{ display: "block" }}>
      <span>{label}</span>
      <input
        style={INPUT}
        value={value}
        inputMode={numeric ? "numeric" : "text"}
        onInput={(e) => set(e.currentTarget.value)}
      />
    </label>
  );
  return (
    <section class="vk-panel">
      <h2>{t("wh.plan.title")}</h2>
      <p>{t("wh.plan.fromLabel")}</p>
      <p class="vk-dim">{t("wh.plan.check")}</p>
      {box(t("wh.plan.name"), name, setName, false)}
      {box(t("wh.plan.gap"), gap, setGap, true)}
      {box(t("wh.plan.max"), max, setMax, true)}
      {msg !== null ? <p role="alert">{msg}</p> : null}
      <button type="button" class="vk-btn vk-primary" onClick={() => void save()}>
        {t("wh.plan.save")}
      </button>
    </section>
  );
}

function Medicine(props: { ctx: ScreenContext }) {
  const { vigil, snapshot, t, fmt } = props.ctx;
  const tz = vigil.clock.tzOffsetMin();
  const [blocked, setBlocked] = useState<{ plan: MedicinePlan; check: DoseCheck } | null>(null);
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const at = (n: number): string => fmt.absolute(asInstant(n), tz);

  const dose = async (plan: MedicinePlan, override?: string): Promise<void> => {
    const r = await vigil.logDose({ watchId: snapshot.watch.id, planId: plan.planId, ...(override !== undefined ? { override: { reason: override } } : {}) });
    if (r.ok) {
      setBlocked(null);
      setReason("");
      return setMsg(null);
    }
    if (r.error.code === "dose_blocked") return setBlocked({ plan, check: r.error.check });
    setMsg(r.error.code === "invalid" && r.error.field === "override" ? t("wh.dose.reason.empty") : errText(t, r.error));
  };

  return (
    <div>
      {snapshot.plans
        .filter((p) => !p.archived)
        .map((p) => {
          const doses = snapshot.events.filter((e) => e.type === "core.dose" && e.data["planId"] === p.planId);
          const lastAt = doses.reduce<number | null>((m, e) => (m === null || e.occurredAt > m ? e.occurredAt : m), null);
          return (
            <section class="vk-panel" key={p.planId}>
              <h3>{p.name}</h3>
              <p class="vk-dim">
                {lastAt === null ? t("wh.dose.none") : t("wh.dose.last", { when: at(lastAt), next: at(lastAt + p.minGap) })}
              </p>
              <button type="button" class="vk-btn vk-primary" onClick={() => void dose(p)}>
                {t("wh.dose.log")}
              </button>
            </section>
          );
        })}
      {snapshot.plans.every((p) => p.archived) ? <p>{t("wh.plan.empty")}</p> : null}
      {blocked !== null ? (
        <section class="vk-panel" role="alert">
          {blocked.check.reasons.includes("too_soon") && blocked.check.lastDose !== null && blocked.check.nextAllowedAt !== null ? (
            <p>
              {t("wh.dose.blocked", {
                who: blocked.check.lastDose.caregiver || t("wh.dose.someone"),
                when: at(blocked.check.lastDose.occurredAt),
                next: at(blocked.check.nextAllowedAt),
              })}
            </p>
          ) : null}
          {blocked.check.reasons.includes("max_in_24h") ? <p>{t("wh.dose.max")}</p> : null}
          <label class="vk-field" style={{ display: "block" }}>
            <span>{t("wh.dose.reason")}</span>
            <input style={INPUT} value={reason} onInput={(e) => setReason(e.currentTarget.value)} />
          </label>
          <div class="vk-row vk-wrap">
            <button type="button" class="vk-btn" onClick={() => { setBlocked(null); setReason(""); }}>
              {t("wh.dose.cancel")}
            </button>
            <button type="button" class="vk-btn" onClick={() => void dose(blocked.plan, reason)}>
              {t("wh.dose.override")}
            </button>
          </div>
        </section>
      ) : null}
      {msg !== null ? <p role="alert">{msg}</p> : null}
      <PlanForm ctx={props.ctx} />
    </div>
  );
}

export const screens: ScreenRegistry = {
  home: (ctx) => <Main {...ctx} />,
  signature: (ctx) => <Ghost ctx={ctx} />,
};
