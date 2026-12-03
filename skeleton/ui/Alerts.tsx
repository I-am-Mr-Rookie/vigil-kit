import { useState } from "preact/hooks";
import type { ComponentChildren } from "preact";
import type { Alert, Severity } from "../src/rules/types.js";
import type { Translate } from "../src/i18n/catalog.js";
import { SEVERITY_SHAPE } from "./theme.js";

const ORDER: Readonly<Record<Severity, number>> = { urgent: 0, due: 1, info: 2 };

/** UI v2 marks (DESIGN-SPEC SK-7): urgent a filled 10 px square, due a 12 x 10 triangle, note a filled 10 px circle. */
const CARD_MARK: Readonly<Record<Severity, { w: number; h: number; d: string }>> = {
  urgent: { w: 10, h: 10, d: "M0 0h10v10H0z" },
  due: { w: 12, h: 10, d: "M6 0L12 10H0z" },
  info: { w: 10, h: 10, d: "M5 0a5 5 0 1 0 0 10A5 5 0 0 0 5 0z" },
};

/** Shape plus word (SK-7). The word is the core severity word in the language in use; never colour alone. */
export function AlertMark(props: { severity: Severity; t: Translate }) {
  const m = CARD_MARK[props.severity];
  return (
    <span class={`vk-amark vk-amark-${props.severity}`}>
      <svg viewBox={`0 0 ${m.w} ${m.h}`} width={m.w} height={m.h} aria-hidden="true" focusable="false">
        <path d={m.d} fill="currentColor" />
      </svg>
      <strong class="vk-amark-word">{props.t(`core.sev.${props.severity}`)}</strong>
    </span>
  );
}

/**
 * Alert card (SK-7): radius 20, the mark and word on top, then the app's content. Urgent sits on the urgent tint, due
 * on the due tint, a note on the surface with a line border. `tone="page"` is the urgent card on a page that is
 * already red (a 2 px urgent border on the surface); `tone="prompt"` is a note on the app's prompt tint.
 */
export function AlertCard(props: { severity: Severity; t: Translate; tone?: "page" | "prompt"; children?: ComponentChildren }) {
  const tone = props.tone === undefined ? "" : ` is-${props.tone}`;
  return (
    <section class={`vk-acard vk-acard-${props.severity}${tone}`}>
      <AlertMark severity={props.severity} t={props.t} />
      <div class="vk-acard-body">{props.children}</div>
    </section>
  );
}

/** Orders alerts for display: urgent, then due, then notes; newest first within a severity. */
export function alertOrder(a: Pick<Alert, "severity" | "firedAt" | "id">, b: Pick<Alert, "severity" | "firedAt" | "id">): number {
  return ORDER[a.severity] - ORDER[b.severity] || b.firedAt - a.firedAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

/** Shape marker plus text label. Severity is never colour alone. */
export function SeverityMark(props: { severity: Severity; t: Translate }) {
  return (
    <span class={`vk-sev vk-sev-${props.severity}`}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
        <path d={SEVERITY_SHAPE[props.severity].path} fill="currentColor" />
      </svg>
      <strong>{props.t(`core.sev.${props.severity}`)}</strong>
    </span>
  );
}

export function AlertBanner(props: { alert: Alert; t: Translate; onAck: (a: Alert) => void; onWhy: (a: Alert) => void }) {
  const { alert, t } = props;
  const [open, setOpen] = useState(false);
  // Seen non-urgent alerts shrink to one line. Urgent alerts never collapse.
  if (alert.state !== "open" && alert.severity !== "urgent" && !open) {
    return (
      <section class={`vk-alert vk-alert-${alert.severity} vk-alert-seen`} role="status">
        <button type="button" class="vk-btn vk-seen" aria-expanded="false" onClick={() => setOpen(true)}>
          <SeverityMark severity={alert.severity} t={t} />
          <span class="vk-alert-msg">{t(alert.messageKey)}</span>
          <span class="vk-dim">{t("core.alert.acked")}</span>
        </button>
      </section>
    );
  }
  return (
    <section class={`vk-alert vk-alert-${alert.severity}`} role={alert.severity === "urgent" ? "alert" : "status"}>
      <SeverityMark severity={alert.severity} t={t} />
      <p class="vk-alert-msg">{t(alert.messageKey)}</p>
      <div class="vk-row">
        <button type="button" class="vk-btn" onClick={() => props.onWhy(alert)}>
          {t("core.alert.why")}
        </button>
        {alert.state === "open" ? (
          <button type="button" class="vk-btn" onClick={() => props.onAck(alert)}>
            {t("core.alert.ack")}
          </button>
        ) : (
          <span class="vk-dim">{t("core.alert.acked")}</span>
        )}
      </div>
    </section>
  );
}

/** Open and acknowledged alerts, urgent first. Render it above everything else (AppShell `banner` slot). */
export function AlertStack(props: { alerts: readonly Alert[]; t: Translate; onAck: (a: Alert) => void; onWhy: (a: Alert) => void }) {
  const shown = props.alerts
    .filter((a) => a.state !== "resolved")
    .slice()
    .sort(alertOrder);
  if (shown.length === 0) return null;
  return (
    <div class="vk-stack">
      {shown.map((a) => (
        <AlertBanner key={`${a.id}:${a.severity}:${a.state}`} alert={a} t={props.t} onAck={props.onAck} onWhy={props.onWhy} />
      ))}
    </div>
  );
}

/** Quote, source, locator, link, derivation. The quote keeps its own language. */
export function WhyView(props: { alert: Alert; t: Translate; onBack: () => void }) {
  const { citation: c } = props.alert;
  const t = props.t;
  return (
    <section class="vk-panel" aria-labelledby="vk-why-title">
      <h2 id="vk-why-title">{t("core.why.title")}</h2>
      <p>{t(props.alert.messageKey)}</p>
      <dl>
        <dt>{t("core.why.source")}</dt>
        <dd>{c.sourceName}</dd>
        <dt>{t("core.why.locator")}</dt>
        <dd>{c.locator}</dd>
        <dt>{t("core.why.quote")}</dt>
        <dd>
          <blockquote lang={c.quoteLang}>{c.quote}</blockquote>
        </dd>
        <dt>{t("core.why.derivation")}</dt>
        <dd>{c.derivation}</dd>
        <dt>{t("core.why.accessed")}</dt>
        <dd>{c.accessed}</dd>
      </dl>
      <p>
        <a href={c.url} rel="noopener noreferrer" target="_blank">
          {t("core.why.link")}
        </a>
      </p>
      <button type="button" class="vk-btn" onClick={props.onBack}>
        {t("core.why.back")}
      </button>
    </section>
  );
}
