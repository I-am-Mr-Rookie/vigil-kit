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
      name: "Dengue Vigil | ডেঙ্গু ভিজিল",
      shortName: "Dengue Vigil",
      themeColor: "#11142B",
      backgroundColor: "#11142B",
      lang: "bn",
      description: "Dengue home watch, in Bangla and English. Works offline. A record, not a diagnosis.",
      icons: [
        { src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
        { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
        { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        { src: "apple-touch-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
      ],
    }),
  ],
});
