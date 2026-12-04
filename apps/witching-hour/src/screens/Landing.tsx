import type { Translate } from "@vigil/core";
import { useState } from "preact/hooks";
import { enabledBlocks } from "../data/citedBlocks.js";
import { SAMPLE_MARKS, SAMPLE_PRESENCE } from "../data/sample.js";
import { glowOf } from "../domain/ghost.js";
import { Dial, GhostArt, Mobile } from "./Art.js";

const Ico = (props: { d: string; size: number }) => (
  <svg viewBox="0 0 24 24" width={props.size} height={props.size} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d={props.d} />
  </svg>
);
const HELP = "M12 4l9 16H3zM12 10v4M12 17h.01";
const BACK = "M15 5l-7 7 7 7";

/** The urgent-symptom list as a layer over the home page: the verified NHS lines, word for word, and the local-number line. */
function HelpLayer(props: { t: Translate; onClose: () => void }) {
  const { t } = props;
  const blocks = enabledBlocks("get_help").filter((b) => b.citation !== null);
  return (
    <div class="wh-layer" role="dialog" aria-modal="true" aria-labelledby="wh-help-h">
      <div class="wh-layer-in">
        <div class="wh-gohead">
          <button type="button" class="wh-circ" aria-label={t("wh.nav.back")} onClick={props.onClose}>
            <Ico d={BACK} size={22} />
          </button>
          <h2 id="wh-help-h">{t("help.title")}</h2>
          <p>{t("wh.lead.nhs")}</p>
        </div>
        {blocks.map((b) =>
          b.citation === null ? null : (
            <div class="wh-qc" key={b.id}>
              <p class="wh-q" lang={b.citation.quoteLang}>
                {"\u201C"}
                {b.citation.quote}
                {"\u201D"}
              </p>
              <p class="wh-src">
                <a href={b.citation.url} rel="noopener noreferrer" target="_blank">
                  {b.citation.sourceName}
                </a>
              </p>
            </div>
          ),
        )}
        <p class="wh-qc" style="font-weight:600;font-size:15.5px">
          {t("help.fallback")}
        </p>
        <button type="button" class="wh-btn wh-btn-ghost wh-btn-w" onClick={props.onClose}>
          {t("wh.nav.back")}
        </button>
      </div>
    </div>
  );
}

/**
 * The home page (WH-S1, P0): the dial and ghost as the hero, then what the app does and does not do. The dial shows a made-up
 * sample night (labelled as such); nothing here reads or writes the log. "Open tonight" takes the tab bar's place and
 * Get help now floats above it.
 */
export function Landing(props: { t: Translate }) {
  const { t } = props;
  const [help, setHelp] = useState(false);
  const glow = glowOf(SAMPLE_PRESENCE, 1, false);
  const row = (kind: "feed" | "diaper" | "sleep", icon: string, key: string) => (
    <div class="wh-row" key={key}>
      <span class={`wh-ci wh-ci-${kind} wh-i-${icon}`} aria-hidden="true" />
      <b>{t(key)}</b>
    </div>
  );
  return (
    <>
      <main class="wh-land" aria-hidden={help ? "true" : undefined}>
        <div class="wh-land-top">
          <div class="wh-wm">
            <GhostArt halo={glow.halo} />
            {t("app.title").toLowerCase()}.
          </div>
          <a class="wh-pw" href="?demo=1">
            {t("wh.home.demoShort")}
          </a>
        </div>
        <section class="wh-hero" aria-label={t("wh.home.sample")}>
          <Mobile />
          <Dial marks={SAMPLE_MARKS} presence={SAMPLE_PRESENCE} gid="wh-glow-home" />
        </section>
        <h1>{t("wh.home.h1")}</h1>
        <p class="wh-lead">{t("wh.home.lead")}</p>
        <a class="wh-btn wh-btn-ghost wh-btn-w" href="?demo=1">
          {t("wh.demo.link")}
        </a>
        <div class="wh-caps">{t("wh.ctx.does")}</div>
        <div class="wh-grp">
          {row("feed", "night", "firstrun.does.2")}
          {row("diaper", "medicine", "firstrun.does.3")}
          {row("sleep", "handoff", "firstrun.does.4")}
        </div>
        <div class="wh-caps">{t("wh.ctx.doesNot")}</div>
        <div class="wh-card">
          <p style="margin:0 0 10px">{t("app.doesNot")}</p>
          <p style="margin:0;font-weight:700">{t("app.seekCare")}</p>
        </div>
        <p class="wh-fine">{t("wh.home.sample")}</p>
      </main>
      <div class="wh-land-bar">
        <a class="wh-open" href="./">
          {t("wh.home.open")}
        </a>
        <button type="button" class="wh-help" onClick={() => setHelp(true)}>
          <span class="wh-hi">
            <Ico d={HELP} size={18} />
          </span>
          {t("help.button")}
        </button>
      </div>
      {help ? <HelpLayer t={t} onClose={() => setHelp(false)} /> : null}
    </>
  );
}
