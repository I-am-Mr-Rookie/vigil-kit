import { defineConfig } from "vite";
import { vigilPwa } from "@vigil/core/pwa";

// Self-hosted font files (src/fonts.ts). One file per script; see docs/THIRD-PARTY.md.
const FONT_FILES = [
  { find: /^dv-font-latin(\?.*)?$/, replacement: "@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2$1" },
  { find: /^dv-font-bengali(\?.*)?$/, replacement: "@fontsource-variable/anek-bangla/files/anek-bangla-bengali-wght-normal.woff2$1" },
];

export default defineConfig({
  base: "./",
  resolve: { alias: FONT_FILES },
  esbuild: { jsx: "automatic", jsxImportSource: "preact" },
  plugins: [
    vigilPwa({
      appId: "dengue-vigil",
      name: "Dengue Vigil",
      shortName: "Dengue Vigil",
      themeColor: "#11142B",
      backgroundColor: "#11142B",
      icons: [{ src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
    }),
  ],
});
