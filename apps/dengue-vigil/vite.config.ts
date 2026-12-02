import { defineConfig } from "vite";
import { vigilPwa } from "@vigil/core/pwa";

export default defineConfig({
  base: "./",
  esbuild: { jsx: "automatic", jsxImportSource: "preact" },
  plugins: [
    vigilPwa({
      appId: "dengue-vigil",
      name: "Dengue Vigil",
      shortName: "Dengue Vigil",
      themeColor: "#10142a",
      backgroundColor: "#10142a",
      icons: [{ src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
    }),
  ],
});
