# App icons

Own artwork only. No generated images, no third-party assets. Source is `scripts/gen-icons.mjs`; it writes `public/icon.svg` and renders PNGs with Chromium (Playwright, already a dev dependency). PNGs are committed. Rerun `node scripts/gen-icons.mjs` after changing the artwork.

| App | Mark | Ground | Mark colours |
|---|---|---|---|
| Witching Hour | Ghost (the app's own ghost glyph) | #14100D warm near-black | #F2A65A candle amber |
| Dengue Vigil | Hourglass (the app's own mark) | #11142B ink | #A9B4F6 indigo, #EFE9DC bone |

| File | Size | Use |
|---|---|---|
| `icon.svg` | any | Browser tab, rounded square |
| `icon-192.png`, `icon-512.png` | 192, 512 | Manifest, purpose any |
| `icon-maskable-512.png` | 512 | Manifest, purpose maskable. Mark stays inside the central 80% circle |
| `apple-touch-icon.png` | 180 | iOS home screen. Opaque square; iOS rounds it |

All five are listed in the manifest, so the service worker precaches them and install works offline. `theme_color` and `background_color` match each app's ground. Checked by `tools/e2e/specs/pwa.spec.mjs`.
