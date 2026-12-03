// Generates each app's own icon artwork: public/icon.svg plus PNGs rendered from it with Chromium.
// Run: node scripts/gen-icons.mjs   (PNGs are committed; rerun only when the artwork changes.)
// Artwork is drawn here: the ghost path is the app's own glyph (apps/witching-hour/src/glyphs/icons.ts),
// the hourglass is Dengue Vigil's own mark. No third-party or generated images.
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const GHOST =
  "M5 21V11a7 7 0 0 1 14 0v10l-2.5-2-2 2-2.5-2-2.5 2-2-2zM8.6 10.5a1.1 1.1 0 1 0 2.2 0 1.1 1.1 0 1 0-2.2 0zM13.2 10.5a1.1 1.1 0 1 0 2.2 0 1.1 1.1 0 1 0-2.2 0z";
const HOURGLASS =
  '<path d="M16 10C16 33 29 40 29 48C29 56 16 63 16 86H48C48 63 35 56 35 48C35 40 48 33 48 10Z" fill="#232A55" stroke="#A9B4F6" stroke-width="2.5" stroke-linejoin="round"/><path d="M19.5 30H44.5C42 37 35 41 34 46H30C29 41 22 37 19.5 30Z" fill="#A9B4F6"/><path d="M18 84C19 72 26 66 32 64C38 66 45 72 46 84Z" fill="#A9B4F6"/><rect x="10" y="4" width="44" height="6" rx="3" fill="#EFE9DC"/><rect x="10" y="86" width="44" height="6" rx="3" fill="#EFE9DC"/>';

// scale: mark size. "any" fills more; "maskable" keeps the mark inside the central 80% circle.
const APPS = {
  "witching-hour": {
    bg: "#14100D",
    mark: (s) => `<g transform="translate(${256 - 12 * s} ${256 - 12.5 * s}) scale(${s})"><path fill="#F2A65A" fill-rule="evenodd" d="${GHOST}"/></g>`,
    any: 20,
    maskable: 15,
  },
  "dengue-vigil": {
    bg: "#11142B",
    mark: (s) => `<g transform="translate(${256 - 32 * s} ${256 - 48 * s}) scale(${s})">${HOURGLASS}</g>`,
    any: 3.6,
    maskable: 3,
  },
};

const svg = (a, scale, rx = 0) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${rx}" fill="${a.bg}"/>${a.mark(scale)}</svg>`;

const browser = await chromium.launch();
try {
  for (const [id, a] of Object.entries(APPS)) {
    const dir = new URL(`../apps/${id}/public/`, import.meta.url);
    mkdirSync(dir, { recursive: true });
    writeFileSync(new URL("icon.svg", dir), svg(a, a.any, 112) + "\n");
    const jobs = [
      ["icon-192.png", 192, svg(a, a.any)],
      ["icon-512.png", 512, svg(a, a.any)],
      ["icon-maskable-512.png", 512, svg(a, a.maskable)],
      ["apple-touch-icon.png", 180, svg(a, a.any)], // opaque square: iOS rounds it itself
    ];
    for (const [file, size, markup] of jobs) {
      const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
      await page.setContent(`<body style="margin:0">${markup.replace("<svg ", `<svg width="${size}" height="${size}" `)}</body>`);
      writeFileSync(new URL(file, dir), await page.screenshot({ type: "png" }));
      await page.close();
    }
    console.log(`${id}: icon.svg + 4 PNGs`);
  }
} finally {
  await browser.close();
}
