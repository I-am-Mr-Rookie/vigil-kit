# PWA-ICON: real installability (RD-FG2 finding F2)

Status: DONE
Changed: PNG icons per app (192, 512, maskable 512, apple-touch 180) from own SVG marks (ghost, hourglass) via `scripts/gen-icons.mjs`. Both vite configs list all icons (so the SW precaches them), add lang and description. Both index.html have `<link rel="apple-touch-icon">`. theme-color meta was already injected by the plugin.
Colours: WH theme and background now #14100D (was #0C0807) to match the design brief. DV manifest name is "Dengue Vigil | ডেঙ্গু ভিজিল", lang bn. The Bangla name is the app's existing draft title, still pending Koushik's review.
Skeleton: added optional `lang` and `description` to `PwaOptions` (additive, no app breaks). Updated `skeleton/api-surface.snap.txt`. Needs conductor approval per build-system.
Tests: new `tools/e2e/specs/pwa.spec.mjs` (manifest fields, each icon 200 + content type + PNG header size, apple-touch, precache, CDP `Page.getInstallabilityErrors`). DV full e2e 47/47, WH full e2e 29 passed, 1 skipped. Installability errors: none, both apps.
Checks: typecheck ok, `npm run check` ok (size WH 43.7 KB, DV 48.4 KB gzip), vitest 196/198 after snapshot update. Remaining local failure is the known CRLF citations freshness test (RD-FG2), not this change.
Skipped: WebKit run, live-URL run (needs redeploy), real-device install.
Risk: port 4171 was held by another session, so WH e2e ran on a private server at 4181. Icons are not JS, so the size budget is unchanged.
Devlog: docs/kiro/devlog.md (PWA-ICON).
