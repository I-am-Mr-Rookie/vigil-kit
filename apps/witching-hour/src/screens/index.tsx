import type { ScreenRegistry } from "@vigil/core";
import { glyphs } from "../glyphs/index.js";
import { GHOST } from "../data/theme.js";

// Scaffold (WH-A). Home, tabs and sheets arrive in WH-12 and later.
// The ghost is drawn here. Opacity is the floor until ghostPresence (WH-10) is wired.
export const screens: ScreenRegistry = {
  home: ({ t }) => (
    <main aria-label={t("app.title")} style={{ padding: "16px", textAlign: "center" }}>
      <h1>{t("app.title")}</h1>
      <p>{t("app.tagline")}</p>
    </main>
  ),
  signature: ({ t }) => (
    <svg
      role="img"
      aria-label={t("wh.signature.alt")}
      viewBox="0 0 24 24"
      width="96"
      height="96"
      style={{ opacity: GHOST.floor, filter: "drop-shadow(0 0 6px #E8913A)" }}
    >
      <path d={glyphs["ghost"] ?? ""} fill="currentColor" fillRule="evenodd" />
    </svg>
  ),
};
