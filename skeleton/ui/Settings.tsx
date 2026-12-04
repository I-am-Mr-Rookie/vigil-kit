import { useState } from "preact/hooks";
import type { FirstRunConfig } from "../src/app/appConfig.js";
import type { Translate } from "../src/i18n/catalog.js";
import type { DigitStyle } from "../src/i18n/prefs.js";
import type { Lang } from "../src/time/format.js";
import type { Motion } from "./motion.js";

function Choice<T extends string>(props: { legend: string; value: T; options: readonly { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset class="vk-field">
      <legend>{props.legend}</legend>
      <div class="vk-row">
        {props.options.map((o) => (
          <button key={o.v} type="button" class="vk-btn" aria-pressed={props.value === o.v} onClick={() => props.onChange(o.v)}>
            {o.v === props.value ? "\u2713 " : ""}
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function LanguageToggle(props: { lang: Lang; t: Translate; onChange: (l: Lang) => void }) {
  return (
    <Choice
      legend={props.t("core.lang.label")}
      value={props.lang}
      options={[
        { v: "en", label: props.t("core.lang.en") },
        { v: "bn", label: props.t("core.lang.bn") },
      ]}
      onChange={props.onChange}
    />
  );
}

export function DigitStyleToggle(props: { digits: DigitStyle; t: Translate; onChange: (d: DigitStyle) => void }) {
  return (
    <Choice
      legend={props.t("core.digits.label")}
      value={props.digits}
      options={[
        { v: "native", label: props.t("core.digits.native") },
        { v: "western", label: props.t("core.digits.western") },
      ]}
      onChange={props.onChange}
    />
  );
}

export function MotionToggle(props: { motion: Motion; t: Translate; onChange: (m: Motion) => void }) {
  return (
    <Choice
      legend={props.t("core.motion.label")}
      value={props.motion}
      options={[
        { v: "on", label: props.t("core.motion.on") },
        { v: "reduced", label: props.t("core.motion.reduced") },
      ]}
      onChange={props.onChange}
    />
  );
}

function Content(props: { config: FirstRunConfig; t: Translate }) {
  const { config: c, t } = props;
  return (
    <>
      <h2>{t(c.titleKey)}</h2>
      <h3>{t("core.firstrun.does")}</h3>
      <ul>
        {c.doesKeys.map((k) => (
          <li key={k}>{t(k)}</li>
        ))}
      </ul>
      <h3>{t("core.firstrun.doesNot")}</h3>
      <ul>
        {c.doesNotKeys.map((k) => (
          <li key={k}>{t(k)}</li>
        ))}
      </ul>
      <p>
        <strong>{t(c.seekCareKey)}</strong>
      </p>
    </>
  );
}

/** Texts come from `config.firstRun` only. */
export function FirstRun(props: { config: FirstRunConfig; t: Translate; onStart: () => void }) {
  return (
    <section class="vk-panel">
      <Content config={props.config} t={props.t} />
      <button type="button" class="vk-btn vk-primary" onClick={props.onStart}>
        {props.t("core.firstrun.start")}
      </button>
    </section>
  );
}

export function About(props: { config: FirstRunConfig; t: Translate; onClose: () => void }) {
  return (
    <section class="vk-panel">
      <h1>{props.t("core.about.title")}</h1>
      <Content config={props.config} t={props.t} />
      <button type="button" class="vk-btn" onClick={props.onClose}>
        {props.t("core.close")}
      </button>
    </section>
  );
}

/** Two taps: ask, then confirm. */
export function DeleteAll(props: { t: Translate; onDelete: () => Promise<void> }) {
  const [asking, setAsking] = useState(false);
  const { t } = props;
  return (
    <section class="vk-panel">
      <h2>{t("core.delete.title")}</h2>
      {asking ? (
        <>
          <p>{t("core.delete.body")}</p>
          <div class="vk-row">
            <button type="button" class="vk-btn" onClick={() => setAsking(false)}>
              {t("core.cancel")}
            </button>
            <button type="button" class="vk-btn vk-primary" onClick={() => void props.onDelete()}>
              {t("core.delete.confirm")}
            </button>
          </div>
        </>
      ) : (
        <button type="button" class="vk-btn" onClick={() => setAsking(true)}>
          {t("core.delete.title")}
        </button>
      )}
    </section>
  );
}
