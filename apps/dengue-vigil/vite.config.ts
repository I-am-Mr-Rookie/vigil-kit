import { defineConfig } from "vite";
import { vigilPwa } from "@vigil/core/pwa";

// Self-hosted font files (src/fonts.ts). One file per script; see docs/THIRD-PARTY.md.
const FONT_FILES = [
  { find: /^dv-font-latin(\?.*)?$/, replacement: "@fontsource-variable/baloo-2/files/baloo-2-latin-wght-normal.woff2$1" },
  { find: /^dv-font-bn-display(\?.*)?$/, replacement: "@fontsource-variable/baloo-da-2/files/baloo-da-2-bengali-wght-normal.woff2$1" },
  { find: /^dv-font-bn-body(\?.*)?$/, replacement: "@fontsource-variable/noto-sans-bengali/files/noto-sans-bengali-bengali-wght-normal.woff2$1" },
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
      themeColor: "#10150F",
      backgroundColor: "#10150F",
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
