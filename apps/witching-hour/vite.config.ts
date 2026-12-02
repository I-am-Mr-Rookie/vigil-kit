import { defineConfig } from "vite";
import { vigilPwa } from "@vigil/core/pwa";

export default defineConfig({
  base: "./",
  esbuild: { jsx: "automatic", jsxImportSource: "preact" },
  plugins: [
    vigilPwa({
      appId: "witching-hour",
      name: "Witching Hour",
      shortName: "Witching Hour",
      themeColor: "#121316",
      backgroundColor: "#121316",
      icons: [{ src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
    }),
  ],
});
