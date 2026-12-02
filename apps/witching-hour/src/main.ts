import { mountApp } from "@vigil/core/ui";
import { config } from "./config.js";

// Boot is core's job (SK-F). The app only supplies config and screens.
const root = document.getElementById("app");
if (root) void mountApp(config, root);
