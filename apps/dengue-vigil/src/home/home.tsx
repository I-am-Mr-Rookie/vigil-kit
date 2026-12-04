// DV-S1 Home page `/` (UI v2 U2-E03, mock dv-landing.html): the ring with a lit Bati, the promise in two languages, one tap to
// the working tool (Open the watch) or the demo, three things it does, what it does not do, the "If in doubt" line, chips,
// the footer, and a sticky bar with the Go to hospital now pill. No clinical number or quote is drawn here: the three
// lines are app words from the catalog. Every link is same-origin except two footer links (GitHub, Witching Hour), which
// are plain anchors: the page makes no request to them.
import { render } from "preact";
import { useEffect, useState } from "preact/hooks";
import { makeTranslator, SystemClock, type Lang, type Translate } from "@vigil/core";
import { applyTheme, devicePrefersDark, localMinutes, resolveTheme, saveLang, THEME_META_KEY, withCore, type MetaStore } from "@vigil/core/ui";
import { RING } from "../data/constants.js";
import { bn } from "../i18n/bn.js";
import { en } from "../i18n/en.js";
import { HOSPITAL, DEMO, WATCH } from "../router.js";
import { Bati, G } from "../screens/today.js";
import { dayTheme, nightTheme } from "../theme.js";
import { homeCss } from "./homeCss.js";

const GITHUB = "https://github.com/I-am-Mr-Rookie/vigil-kit";
const SIBLING = "https://witching-hour-production-abcea114.up.railway.app/";
const CIRC = 2 * Math.PI * RING.r;
/** Drawing only: how much of the ring is inked on the home page, and where the Spark sits (the same maths as Today). */
const HOME_ARC = 0.68;
const SPARK = { x: 20.4, y: 137.5 } as const;

const catalogs = withCore({ en, bn });
const tr = (l: Lang): Translate => makeTranslator(l, catalogs, () => undefined);

interface InstallEvent extends Event {
  prompt: () => Promise<unknown>;
}

const isIos = (): boolean => /iPad|iPhone|iPod/.test(navigator.userAgent) && !("MSStream" in window);

function Wordmark(props: { name: string }) {
  return (
    <span class="dvl-wm">
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="9" fill="none" stroke="var(--dv-track)" stroke-width="3" />
        <circle cx="12" cy="12" r="9" fill="none" stroke="var(--dv-text)" stroke-width="3" stroke-linecap="round" stroke-dasharray="56.5" stroke-dashoffset="18" transform="rotate(-90 12 12)" />
      </svg>
      {props.name}
    </span>
  );
}

function Feature(props: { glyph: string; title: string; text: string }) {
  return (
    <div class="dvl-feat">
      <span class="dvl-ci">
        <G id={props.glyph} size={22} />
      </span>
      <span>
        <b>{props.title}</b>
        <span>{props.text}</span>
      </span>
    </div>
  );
}

function Home(props: { store: MetaStore; initial: Lang }) {
  const [lang, setLang] = useState<Lang>(props.initial);
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const t = tr(lang);
  const other: Lang = lang === "en" ? "bn" : "en";
  const standalone = matchMedia("(display-mode: standalone)").matches;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t("app.title");
  }, [lang]);
  useEffect(() => {
    const on = (e: Event): void => {
      e.preventDefault();
      setInstall(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);

  const pick = (l: Lang): void => {
    setLang(l);
    void saveLang(props.store, l);
  };
  const hint = install === null && !standalone && isIos();
  const cx = RING.cx;
  const cy = RING.cy;
  return (
    <div class="dvl">
      <header class="dvl-top">
        <Wordmark name={t("app.title")} />
        <button type="button" class="dvl-pill" lang={other} onClick={() => pick(other)}>
          {tr(other)(other === "bn" ? "core.lang.bn" : "core.lang.en")}
        </button>
      </header>
      {lang === "bn" ? (
        <p class="dvl-draft" lang="bn">
          {t("dv.lang.draftMark")}
        </p>
      ) : null}
      <main>
        <section class="dvl-hero">
          <div class="dvl-ring">
            <svg viewBox="0 0 200 200" width="210" height="210" class="dvl-rg" aria-hidden="true" focusable="false">
              <circle cx={cx} cy={cy} r={RING.r} fill="none" stroke="var(--dv-track)" stroke-width={RING.stroke} />
              <circle
                cx={cx}
                cy={cy}
                r={RING.r}
                fill="none"
                stroke="var(--dv-text)"
                stroke-width={RING.stroke}
                stroke-linecap="round"
                stroke-dasharray={`${CIRC.toFixed(1)} ${CIRC.toFixed(1)}`}
                stroke-dashoffset={(CIRC * (1 - HOME_ARC)).toFixed(1)}
                transform={`rotate(-90 ${cx} ${cy})`}
              />
              <circle cx={SPARK.x} cy={SPARK.y} r="5.5" fill="var(--dv-flame)" />
            </svg>
            <Bati state="lit" class="dv-bati dvl-bati" size={116} />
          </div>
          <h1>{t("dv.home.h1")}</h1>
          <p class="dvl-bl" lang={other}>
            {tr(other)("dv.home.h1")}
          </p>
          <p class="dvl-lead">{t("dv.home.lead")}</p>
          <a class="dvl-btn" href={WATCH}>
            <G id="plus" size={20} />
            {t("dv.home.open")}
          </a>
          <a class="dvl-btn dvl-ghost" href={DEMO}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M8 5.5v13l10.5-6.5z" />
            </svg>
            {t("dv.home.demo")}
          </a>
        </section>
        <h2 class="dvl-caps">{t("dv.home.does")}</h2>
        <div class="dvl-grp">
          <Feature glyph="clock" title={t("dv.home.f1.t")} text={t("dv.home.f1.s")} />
          <Feature glyph="check" title={t("dv.home.f2.t")} text={t("dv.home.f2.s")} />
          <Feature glyph="card" title={t("dv.home.f3.t")} text={t("dv.home.f3.s")} />
        </div>
        <h2 class="dvl-caps" id="about">
          {t("dv.home.doesNot")}
        </h2>
        <p class="dvl-not">{t("app.doesNot")}</p>
        <p class="dvl-say">
          <span class="dvl-rd">
            <G id="hospital" size={14} />
          </span>
          {t("app.seekCare")}
        </p>
        <div class="dvl-chips">
          <span class="dvl-chip">
            <G id="clock" size={16} />
            {t("dv.home.offline")}
          </span>
          {install === null ? null : (
            <button type="button" class="dvl-chip dvl-chip-btn" onClick={() => void install.prompt()}>
              <G id="install" size={16} />
              {t("dv.home.install")}
            </button>
          )}
          {hint ? (
            <span class="dvl-chip">
              <G id="install" size={16} />
              {t("dv.home.iosHint")}
            </span>
          ) : null}
        </div>
      </main>
      <footer class="dvl-foot">
        <p>{t("dv.home.disclaimer")}</p>
        <p>{t("dv.home.built")}</p>
        <p class="dvl-links">
          <a href="#about">{t("dv.home.about")}</a>
          <a href={GITHUB} rel="noopener">
            {t("dv.home.github")}
          </a>
          <a href={SIBLING} rel="noopener">
            {t("dv.home.sibling")}
          </a>
        </p>
      </footer>
      <div class="dvl-fade" aria-hidden="true" />
      <a class="dvl-hosp" href={HOSPITAL}>
        <span class="dvl-hi">
          <G id="hospital" size={18} />
        </span>
        <span class="dvl-hl">
          <b>{t("help.button")}</b>
          <small lang={other}>{tr(other)("help.button")}</small>
        </span>
      </a>
      <nav class="dvl-bar" aria-label={t("core.nav.main")}>
        <a class="dvl-btn" href={WATCH}>
          {t("dv.home.open")}
        </a>
      </nav>
    </div>
  );
}

/** Applies the saved or automatic theme, then draws the home page into `root`. */
export async function mountHome(root: HTMLElement, store: MetaStore, lang: Lang): Promise<void> {
  const saved = await store.getMeta<string>(THEME_META_KEY);
  const choice = saved === "day" || saved === "night" ? saved : "auto";
  const mode = resolveTheme(choice, devicePrefersDark(window), localMinutes(SystemClock.now(), SystemClock.tzOffsetMin()));
  applyTheme(mode === "day" ? dayTheme : nightTheme, document.documentElement);
  const style = document.createElement("style");
  style.textContent = homeCss;
  document.head.appendChild(style);
  document.documentElement.lang = lang;
  render(<Home store={store} initial={lang} />, root);
}
