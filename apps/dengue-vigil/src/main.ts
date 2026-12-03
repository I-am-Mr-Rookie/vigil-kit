import { mountApp } from "@vigil/core/ui";
import { config } from "./config.js";
import { injectAppCss } from "./appCss.js";

const root = document.getElementById("app");
if (root) {
  // mountApp adds the shell CSS before its first await, so the app CSS added next comes later and wins at equal specificity.
  void mountApp(config, root);
  injectAppCss();
}
