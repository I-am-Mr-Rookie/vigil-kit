import { useEffect, useState } from "preact/hooks";
import { Digits } from "./Digits.js";
import { MS_PER_SECOND, TIMER_RING_FULL_MS, UNDO_WINDOW_MS } from "../src/constants.js";
import type { Translate } from "../src/i18n/catalog.js";
import type { EventTypeDef, FieldDef } from "../src/log/eventLog.js";
import { asDuration, type EventData, type Instant, type JsonValue, type VigilEvent } from "../src/model/types.js";
import type { Formatter } from "../src/time/format.js";

const RING_R = 20;
const RING_C = 2 * Math.PI * RING_R;
const RING_VIEW = 48;

/** Elapsed time since `since`, readable at arm's length. The label is text, the ring is extra. */
export function Timer(props: {
  since: Instant;
  now: Instant;
  label: string;
  fmt: Formatter;
  shape?: "ring" | "bar";
  tone: "calm" | "due" | "urgent";
}) {
  const elapsed = Math.max(0, props.now - props.since);
  const frac = Math.min(1, elapsed / TIMER_RING_FULL_MS);
  const text = props.fmt.duration(asDuration(elapsed));
  return (
    <div class={`vk-timer vk-tone-${props.tone}`} role="timer" aria-label={`${props.label}: ${text}`}>
      {props.shape === "bar" ? (
        <div class="vk-bar-track" aria-hidden="true">
          <div class="vk-bar-fill" style={{ width: `${frac * 100}%` }} />
        </div>
      ) : (
        <svg viewBox={`0 0 ${RING_VIEW} ${RING_VIEW}`} width="56" height="56" aria-hidden="true" focusable="false">
          <circle cx="24" cy="24" r={RING_R} fill="none" stroke="var(--vk-border)" stroke-width="4" />
          <circle
            cx="24"
            cy="24"
            r={RING_R}
            fill="none"
            stroke="currentColor"
            stroke-width="4"
            stroke-dasharray={`${frac * RING_C} ${RING_C}`}
            transform="rotate(-90 24 24)"
          />
        </svg>
      )}
      <div>
        <div class="vk-dim">{props.label}</div>
        <div class="vk-timer-num"><Digits text={text} /></div>
      </div>
    </div>
  );
}

export function LogButton(props: { def: EventTypeDef; t: Translate; onLog: () => void; size?: "primary" | "secondary" }) {
  return (
    <button type="button" class={`vk-btn ${props.size === "secondary" ? "" : "vk-primary-big"}`} onClick={props.onLog}>
      {props.t(props.def.labelKey)}
    </button>
  );
}

type Draft = Record<string, JsonValue>;

function ready(def: EventTypeDef, d: Draft): boolean {
  return def.fields.every((f) => !("required" in f && f.required) || d[f.name] !== undefined);
}

function Stepper(props: { f: Extract<FieldDef, { kind: "count" | "value" }>; v: number | undefined; t: Translate; set: (n: number) => void }) {
  const { f, v } = props;
  const dec = (): void => props.set(v === undefined ? f.min : Math.max(f.min, v - 1));
  const inc = (): void => props.set(v === undefined ? f.min : Math.min(f.max, v + 1));
  return (
    <div class="vk-row">
      <button type="button" class="vk-btn" aria-label="-" onClick={dec}>
        {"\u2212"}
      </button>
      <output class="vk-timer-num">{v ?? "\u2013"}</output>
      <button type="button" class="vk-btn" aria-label="+" onClick={inc}>
        +
      </button>
      {f.kind === "value" ? <span class="vk-dim">{props.t(f.unitKey)}</span> : null}
    </div>
  );
}

/** Taps only, no keyboard. Option labels use keys `<labelKey>.<option>`; checklist items `<labelKey>.<itemId>`. */
export function LogSheet(props: { def: EventTypeDef; t: Translate; onSubmit: (data: EventData) => void; onCancel: () => void }) {
  const { def, t } = props;
  const [d, setD] = useState<Draft>({});
  const put = (name: string, v: JsonValue): void => setD((p) => ({ ...p, [name]: v }));
  return (
    <section class="vk-sheet vk-panel" aria-labelledby="vk-sheet-title">
      <h2 id="vk-sheet-title">{t(def.labelKey)}</h2>
      {def.fields.map((f) => (
        <fieldset key={f.name} class="vk-field">
          <legend>{t(f.labelKey)}</legend>
          {f.kind === "choice" ? (
            <div class="vk-row vk-wrap">
              {f.options.map((o) => (
                <button key={o} type="button" class="vk-btn" aria-pressed={d[f.name] === o} onClick={() => put(f.name, o)}>
                  {t(`${f.labelKey}.${o}`)}
                </button>
              ))}
            </div>
          ) : null}
          {f.kind === "count" || f.kind === "value" ? (
            <Stepper f={f} v={typeof d[f.name] === "number" ? (d[f.name] as number) : undefined} t={t} set={(n) => put(f.name, n)} />
          ) : null}
          {f.kind === "flag" ? (
            <button type="button" class="vk-btn" aria-pressed={d[f.name] === true} onClick={() => put(f.name, d[f.name] !== true)}>
              {t("core.log.yes")}
            </button>
          ) : null}
          {f.kind === "checklist" ? (
            <div class="vk-row vk-wrap">
              {f.itemIds.map((id) => {
                const cur = Array.isArray(d[f.name]) ? (d[f.name] as readonly JsonValue[]) : [];
                const on = cur.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    class="vk-btn"
                    aria-pressed={on}
                    onClick={() => put(f.name, on ? cur.filter((x) => x !== id) : [...cur, id])}
                  >
                    {t(`${f.labelKey}.${id}`)}
                  </button>
                );
              })}
            </div>
          ) : null}
        </fieldset>
      ))}
      <div class="vk-row">
        <button type="button" class="vk-btn" onClick={props.onCancel}>
          {t("core.cancel")}
        </button>
        <button type="button" class="vk-btn vk-primary" disabled={!ready(def, d)} onClick={() => props.onSubmit(d)}>
          {t("core.log.save")}
        </button>
      </div>
    </section>
  );
}

/** Shows for UNDO_WINDOW_MS after a log. The countdown is text, so reduced motion needs no special case. */
export function UndoBar(props: { event: VigilEvent; t: Translate; fmt?: Formatter; onUndo: (e: VigilEvent) => void; onExpire?: () => void }) {
  const total = Math.round(UNDO_WINDOW_MS / MS_PER_SECOND);
  const [left, setLeft] = useState(total);
  const { onExpire } = props;
  useEffect(() => {
    const h = setInterval(() => setLeft((n) => n - 1), MS_PER_SECOND);
    return () => clearInterval(h);
  }, [props.event.id]);
  useEffect(() => {
    if (left <= 0) onExpire?.();
  }, [left]);
  if (left <= 0) return null;
  return (
    <div class="vk-undo" role="status">
      <span>{props.t("core.undo.logged")}</span>
      <span class="vk-dim">{props.t("core.undo.left", { s: props.fmt ? props.fmt.number(left) : left })}</span>
      <button type="button" class="vk-btn vk-primary" onClick={() => props.onUndo(props.event)}>
        {props.t("core.undo.undo")}
      </button>
    </div>
  );
}
