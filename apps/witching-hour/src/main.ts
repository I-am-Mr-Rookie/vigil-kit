import { mountApp } from "@vigil/core/ui";
import { config } from "./config.js";
import { en } from "./copy/en.js";
import { installAppStyles } from "./styles.js";

// Boot is core's job (SK-F). The app supplies config, screens and its own CSS.
const root = document.getElementById("app");
if (root) {
  const tx = (k: string): string => en[k]?.text ?? k;
  // App CSS goes in first; its rules start with `html body` so they win over the core CSS added later.
  installAppStyles(document, {
    title: tx("app.title"),
    headDoes: tx("wh.ctx.does"),
    headDoesNot: tx("wh.ctx.doesNot"),
    does: [1, 2, 3, 4].map((n) => tx(`firstrun.does.${n}`)),
    doesNot: [1, 2, 3].map((n) => tx(`firstrun.doesNot.${n}`)),
    care: tx("app.seekCare"),
  });
  void mountApp(config, root);
}
