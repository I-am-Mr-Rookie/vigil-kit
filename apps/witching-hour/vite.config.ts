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
      themeColor: "#14100D",
      backgroundColor: "#14100D",
      lang: "en",
      description: "A night log for newborn parents. Works offline. A record, not a diagnosis.",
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
