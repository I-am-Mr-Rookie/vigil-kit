import { render } from "preact";
import type { AppConfig } from "../src/app/appConfig.js";
import { makeTranslator, type Translate } from "../src/i18n/catalog.js";
import { withCore } from "../src/i18n/core.js";
import { AppShell } from "./AppShell.js";
import { registerServiceWorker } from "./registerSw.js";
import { shellCss } from "./styles.js";
import { applyTheme } from "./theme.js";

function Placeholder(props: { config: AppConfig; t: Translate }) {
  const { firstRun } = props.config;
  const t = props.t;
  return (
    <section>
      <h1>{t(firstRun.titleKey)}</h1>
      <ul>
        {firstRun.doesKeys.map((k) => (
          <li key={k}>{t(k)}</li>
        ))}
      </ul>
      <ul>
        {firstRun.doesNotKeys.map((k) => (
          <li key={k}>{t(k)}</li>
        ))}
      </ul>
      <p>{t(firstRun.seekCareKey)}</p>
    </section>
  );
}

/**
 * Boot helper. SK-A shell: theme, translator, shell, service worker.
 * Store, Vigil facade and router are wired by later skeleton tasks.
 */
export function mountApp(config: AppConfig, root: HTMLElement): Promise<void> {
  const doc = root.ownerDocument;
  applyTheme(config.theme, doc.documentElement);
  const style = doc.createElement("style");
  style.textContent = shellCss;
  doc.head.appendChild(style);
  doc.documentElement.lang = config.defaultLang;

  const t = makeTranslator(config.defaultLang, withCore(config.catalogs), () => undefined);
  const draw = (onUpdate: (() => void) | null): void => {
    render(
      <AppShell config={config} t={t} onUpdate={onUpdate}>
        <Placeholder config={config} t={t} />
      </AppShell>,
      root,
    );
  };
  draw(null);
  registerServiceWorker((apply) => draw(apply));
  return Promise.resolve();
}
