import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import type { AppConfig, ScreenContext } from "../src/app/appConfig.js";
import type { Translate } from "../src/i18n/catalog.js";
import { FALLBACK_GLYPHS, Glyph } from "./Frame.js";

export function HelpButton(props: { label: string; onPress: () => void }) {
  return (
    <button type="button" class="vk-btn vk-primary" onClick={props.onPress}>
      <span aria-hidden="true">{"\u25B2 "}</span>
      {props.label}
    </button>
  );
}

export function HelpPanel(props: {
  config: AppConfig;
  t: Translate;
  ctx: ScreenContext | null;
  onLink: (tabId: string) => void;
  onClose: () => void;
}) {
  const { help } = props.config;
  if (help.screen !== undefined && props.ctx !== null) return help.screen(props.ctx, { onClose: props.onClose, onLink: props.onLink });
  const title = <h2 id="vk-help-title">{props.t(help.titleKey)}</h2>;
  // Optional header block (back button, title, lead line). Apps that set neither get the plain title.
  const head =
    help.backKey === undefined && help.leadKey === undefined ? (
      title
    ) : (
      <div class="vk-help-head">
        {help.backKey !== undefined ? (
          <button type="button" class="vk-help-back" aria-label={props.t(help.backKey)} onClick={props.onClose}>
            <Glyph d={FALLBACK_GLYPHS["back"]} size={22} />
          </button>
        ) : null}
        {title}
        {help.leadKey !== undefined ? <p class="vk-help-lead">{props.t(help.leadKey)}</p> : null}
      </div>
    );
  return (
    <section class="vk-panel" aria-labelledby="vk-help-title">
      {head}
      <ul>
        {help.items.map((i) => (
          <li key={i.id}>
            {help.itemSources === true && i.citation !== null ? (
              <>
                <span class="vk-help-q">{props.t(i.textKey)}</span>
                <span class="vk-help-src">{i.citation.sourceName}</span>
              </>
            ) : (
              props.t(i.textKey)
            )}
          </li>
        ))}
      </ul>
      {(help.extras ?? []).map((x) => (
        <div key={x.id} class="vk-help-extra">
          {x.tabId !== undefined ? (
            <button type="button" class="vk-btn vk-primary-big" onClick={() => props.onLink(x.tabId as string)}>
              {props.t(x.labelKey)}
            </button>
          ) : (
            <>
              <h3>{props.t(x.labelKey)}</h3>
              {x.render !== undefined && props.ctx !== null ? x.render(props.ctx) : null}
            </>
          )}
        </div>
      ))}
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
      {help.backKey === undefined ? (
        <button type="button" class="vk-btn" onClick={props.onClose}>
          {props.t("core.ok")}
        </button>
      ) : null}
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
  /** Screen context for components the app draws inside the help panel. */
  helpCtx?: ScreenContext | null;
  /** Called when a help entry links to an app tab. The panel closes first. */
  onHelpLink?: (tabId: string) => void;
  /** Extra controls in the bottom bar, before the help button (theme switch). */
  barExtra?: ComponentChildren;
}) {
  const [helpOpen, setHelpOpen] = useState(false);
  const shell = useRef<HTMLDivElement>(null);
  // Publish bar heights so content can pad itself and never sit under sticky bars.
  useEffect(() => {
    const el = shell.current;
    if (el === null) return;
    const measure = (): void => {
      const h = (sel: string): number => el.querySelector<HTMLElement>(sel)?.offsetHeight ?? 0;
      el.style.setProperty("--vk-nav-h", `${h(":scope>nav")}px`);
      el.style.setProperty("--vk-bar-h", `${h(":scope>.vk-bar")}px`);
      el.style.setProperty("--vk-notice-h", `${[...el.querySelectorAll<HTMLElement>(":scope>.vk-undo")].reduce((n, u) => n + u.offsetHeight, 0)}px`);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    for (const c of Array.from(el.children)) ro.observe(c);
    return () => ro.disconnect();
  });
  return (
    <div class="vk-shell" ref={shell}>
      {props.banner}
      <main class="vk-main">
        {helpOpen ? (
          <HelpPanel
            config={props.config}
            t={props.t}
            ctx={props.helpCtx ?? null}
            onLink={(id) => {
              setHelpOpen(false);
              props.onHelpLink?.(id);
            }}
            onClose={() => setHelpOpen(false)}
          />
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
        {props.barExtra}
        <HelpButton label={props.t(props.config.help.buttonLabelKey)} onPress={() => setHelpOpen(true)} />
      </div>
    </div>
  );
}
