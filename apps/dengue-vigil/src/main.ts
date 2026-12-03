import { mountApp } from "@vigil/core/ui";
import { config } from "./config.js";
import { savedThemeId, showTheme } from "./themeSwitch.js";

const root = document.getElementById("app");
if (root) {
  void mountApp(config, root);
  // mountApp applies the night theme before its first await; switch to the saved or device choice right after.
  showTheme(savedThemeId());
}
