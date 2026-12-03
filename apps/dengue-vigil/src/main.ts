import { mountApp } from "@vigil/core/ui";
import { config } from "./config.js";
import { injectAppCss } from "./appCss.js";

const root = document.getElementById("app");
if (root) {
  injectAppCss();
  void mountApp(config, root);
}
