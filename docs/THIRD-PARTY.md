# Third-party dependencies

Runtime dependencies (shipped to users). Keep this list minimal.

| Package | Version range | License | Used by | Why |
|---|---|---|---|---|
| preact | ^10.25.4 | MIT | `@vigil/core` | UI runtime, about 4 KB gzip |
| @fontsource-variable/fraunces | ^5.3.0 | OFL-1.1 | `@vigil/witching-hour` | Display and timer face. Only the latin SOFT file (62 KB woff2) is bundled and precached; no remote fonts |
| @fontsource-variable/plus-jakarta-sans | ^5.3.0 | OFL-1.1 | `@vigil/witching-hour` | Text face. Only the latin file (27 KB woff2) is bundled and precached |

Dev dependencies (build, test, lint; never shipped): typescript (Apache-2.0), vite (MIT), vitest (MIT), fast-check (MIT), eslint and @eslint/js (MIT), typescript-eslint (MIT/BSD-2-Clause), @types/node (MIT).

Added by SK-B (2026-12-03): fake-indexeddb ^6.2.8 (Apache-2.0), dev dependency only, runs the IndexedDB store tests in Vitest. Never shipped.

Added by GQ-02 (2026-12-03): @playwright/test (Apache-2.0) and @axe-core/playwright (MPL-2.0), dev dependencies only, run the e2e harness in tools/e2e. Chromium only (npx playwright install chromium). Never shipped.

Added by UI2-04 (2026-12-03), shipped fonts for Dengue Vigil only (`@vigil/dengue-vigil`). They replace Anek Bangla and Hanken Grotesk, which were removed. All three packages and their font files are licensed OFL-1.1 (npm license field and the bundled LICENSE, verified on npm 2026-12-03). One woff2 file per needed subset is bundled and precached; no CSS from the packages is used (our own `@font-face` in `src/fonts.ts`). Sizes are the raw woff2 bytes and are not part of the first-load JavaScript budget.

| Package | Version range | License | Used by | Why |
|---|---|---|---|---|
| @fontsource-variable/baloo-2 | ^5.3.0 | OFL-1.1 | `@vigil/dengue-vigil` | Latin face, file `baloo-2-latin-wght-normal.woff2`, 33,188 B (32.4 KB) |
| @fontsource-variable/baloo-da-2 | ^5.3.0 | OFL-1.1 | `@vigil/dengue-vigil` | Bangla display face, file `baloo-da-2-bengali-wght-normal.woff2`, 90,064 B (88.0 KB) |
| @fontsource-variable/noto-sans-bengali | ^5.3.0 | OFL-1.1 | `@vigil/dengue-vigil` | Bangla body face, file `noto-sans-bengali-bengali-wght-normal.woff2`, 107,720 B (105.2 KB) |
