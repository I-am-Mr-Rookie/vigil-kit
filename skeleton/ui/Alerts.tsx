import { useState } from "preact/hooks";
import type { Alert, Severity } from "../src/rules/types.js";
import type { Translate } from "../src/i18n/catalog.js";
import { SEVERITY_SHAPE } from "./theme.js";

const ORDER: Readonly<Record<Severity, number>> = { urgent: 0, due: 1, info: 2 };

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
    .sort((a, b) => ORDER[a.severity] - ORDER[b.severity] || b.firedAt - a.firedAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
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
