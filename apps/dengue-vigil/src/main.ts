import { mountApp } from "@vigil/core/ui";
import { config } from "./config.js";

const root = document.getElementById("app");
if (root) void mountApp(config, root);
