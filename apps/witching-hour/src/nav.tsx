// UI v2 Run A (U2-A08): Witching Hour in the shared frame. Dock Tonight, Night, Medicine, More; the More sheet holds
// every other existing screen until WH-S8 replaces it (Run D). The Get help pill opens the existing Get help now panel.
import type { TopBarContext, UiConfig } from "@vigil/core";
import { ageDays, ageWeeks, birthDateOf } from "./domain/ageBand.js";
import { glyphs } from "./glyphs/index.js";
import { BirthDate } from "./screens/Birth.js";

/** Hand-drawn 24 x 24 stroke glyphs (1.8 stroke, round caps), DESIGN-SPEC 3.3. Path data only. */
export const NAV_GLYPHS: Readonly<Record<string, string>> = {
  tonight: "M19.5 14.6A7.5 7.5 0 0 1 9.4 4.5a7.5 7.5 0 1 0 10.1 10.1z",
  night: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  medicine: "M10.6 19.4a4.6 4.6 0 0 1-6.5-6.5l6.3-6.3a4.6 4.6 0 0 1 6.5 6.5zM7.3 9.7l7 7",
  more: "M5 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M17 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0",
  help: "M12 4l9 16H3zM12 10v4M12 17h.01",
  guard: "M4 8.5h13M14 5.5l3 3-3 3M20 15.5H7M10 12.5l-3 3 3 3",
  cry: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 10h.01M15 10h.01M8.5 16a4 4 0 0 1 7 0",
  thermometer: "M10 5a2 2 0 0 1 4 0v8.6a4 4 0 1 1-4 0zM12 10v6",
  send: "M7 3h10a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 17 21H7a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 7 3zM12 8v7M9.5 12.5L12 15l2.5-2.5",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  book: "M6 4h12v16H6zM6 13h12",
  play: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM10 8.5v7l6-3.5z",
  back: "M15 5l-7 7 7 7",
};

function Wordmark(c: TopBarContext) {
  return (
    <span class="wh-wordmark">
      <svg viewBox="0 0 24 24" width="22" height="26" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
        <path d={glyphs["ghost"] ?? ""} fill="currentColor" fill-rule="evenodd" />
      </svg>
      <span class="wh-wordmark-name">{c.t("app.title")}</span>
    </span>
  );
}

/** "Baby · {age}", only when the caregiver entered a birth date. Text only, no norm. */
function BabyChip(c: TopBarContext) {
  if (c.ctx === null) return null;
  const { snapshot, vigil, fmt, t } = c.ctx;
  const b = birthDateOf(snapshot.events);
  if (b === null) return null;
  const w = ageWeeks(ageDays(b, snapshot.now, vigil.clock.tzOffsetMin()));
  return <span class="wh-babychip">{w === 1 ? t("wh.top.baby1") : t("wh.top.baby", { w: fmt.number(w) })}</span>;
}

export const ui: UiConfig = {
  dock: [
    { id: "home", labelKey: "wh.nav.tonight", glyph: "tonight" },
    { id: "night", labelKey: "wh.nav.night", glyph: "night" },
    { id: "medicine", labelKey: "wh.nav.medicine", glyph: "medicine" },
    { id: "more", labelKey: "wh.nav.more", glyph: "more" },
  ],
  more: [
    { id: "guard", labelKey: "wh.handoff.title", subtitleKey: "wh.more.guard.sub", glyph: "guard", tone: "feed", target: { kind: "tab", id: "handoff" } },
    { id: "crying", labelKey: "wh.tab.crying", subtitleKey: "wh.more.crying.sub", glyph: "cry", tone: "sleep", target: { kind: "tab", id: "crying" } },
    { id: "temp", labelKey: "wh.type.temp", subtitleKey: "wh.more.temp.sub", glyph: "thermometer", tone: "temp", target: { kind: "tab", id: "temp" } },
    { id: "transfer", labelKey: "wh.more.transfer", subtitleKey: "wh.more.transfer.sub", glyph: "send", target: { kind: "core", id: "transfer" } },
    { id: "settings", labelKey: "wh.more.settings", subtitleKey: "wh.more.settings.sub", glyph: "settings", target: { kind: "core", id: "settings" } },
    { id: "about", labelKey: "wh.nav.about", subtitleKey: "wh.more.about.sub", glyph: "book", target: { kind: "core", id: "about" } },
    { id: "demo", labelKey: "wh.demo.link", subtitleKey: "wh.demo.title", glyph: "play", target: { kind: "href", href: "?demo=1" } },
  ],
  urgent: { variant: "ring", glyph: "help" },
  glyphs: NAV_GLYPHS,
  wordmark: Wordmark,
  topRight: BabyChip,
  settings: (ctx) => <BirthDate ctx={ctx} />,
};
