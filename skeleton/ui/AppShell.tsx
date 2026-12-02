import type { ComponentChildren } from "preact";
import { useState } from "preact/hooks";
import type { AppConfig } from "../src/app/appConfig.js";
import type { Translate } from "../src/i18n/catalog.js";

export function HelpButton(props: { label: string; onPress: () => void }) {
  return (
    <button type="button" class="vk-btn vk-primary" onClick={props.onPress}>
      <span aria-hidden="true">{"\u25B2 "}</span>
      {props.label}
    </button>
  );
}

function HelpPanel(props: { config: AppConfig; t: Translate; onClose: () => void }) {
  const { help } = props.config;
  return (
    <section class="vk-panel" aria-labelledby="vk-help-title">
      <h2 id="vk-help-title">{props.t(help.titleKey)}</h2>
      <ul>
        {help.items.map((i) => (
          <li key={i.id}>{props.t(i.textKey)}</li>
        ))}
      </ul>
      {help.numbers.length === 0 ? (
        <p>{props.t(help.fallbackKey)}</p>
      ) : (
        <ul>
          {help.numbers.map((n) => (
            <li key={n.number}>
              {props.t(n.labelKey)}: <a href={`tel:${n.number}`}>{n.number}</a>
            </li>
          ))}
        </ul>
      )}
      <button type="button" class="vk-btn" onClick={props.onClose}>
        {props.t("core.ok")}
      </button>
    </section>
  );
}

/** Shell: content area, always-visible help button, update-ready notice. */
export function AppShell(props: {
  config: AppConfig;
  t: Translate;
  children?: ComponentChildren;
  /** Set when a new service worker is waiting. Call to apply it. */
  onUpdate?: (() => void) | null;
  /** Pinned above the content on every screen, for example an `AlertStack`. */
  banner?: ComponentChildren;
  /** Above the bottom bar: undo bar, offline notice. */
  notice?: ComponentChildren;
  /** Tab row above the bottom bar. */
  nav?: ComponentChildren;
}) {
  const [helpOpen, setHelpOpen] = useState(false);
  return (
    <div class="vk-shell">
      {props.banner}
      <main class="vk-main">
        {helpOpen ? (
          <HelpPanel config={props.config} t={props.t} onClose={() => setHelpOpen(false)} />
        ) : (
          props.children
        )}
      </main>
      {props.notice}
      {props.nav}
      <div class="vk-bar">
        {props.onUpdate ? (
          <button type="button" class="vk-btn" onClick={props.onUpdate}>
            {props.t("core.update")}
          </button>
        ) : null}
        <HelpButton label={props.t(props.config.help.buttonLabelKey)} onPress={() => setHelpOpen(true)} />
      </div>
    </div>
  );
}
