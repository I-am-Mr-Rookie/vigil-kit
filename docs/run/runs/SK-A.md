# SK-A: Core lane walking skeleton

Status: DONE (see PR for the final commit). Lane: Core. Tasks: SK-01, SK-02, SK-04, SK-05, SK-06, SK-08.

Changed:
- Root tooling: npm workspaces, `.nvmrc` 24.18.0, strict tsconfig, ESLint ban list, Vitest (fast 50 runs, full 1,000), lockfile.
- `skeleton/src/**` interface stubs per design 3 (types final; bodies throw except clock, compareEvents, i18n helpers).
- `skeleton/ui` mountApp + AppShell + help panel + theme vars; `skeleton/pwa` Vite plugin + service worker.
- `tools/serve` static server; `tools/checks/{skeleton,size}.mjs` placeholders print "TODO guardrails".
- `apps/witching-hour`, `apps/dengue-vigil`: placeholder AppConfig + index; each builds to `dist` (7.7 KB gz JS).
- `skeleton/CONTRACT.md`, `skeleton/api-surface.snap.txt` + test.

Checks run (local, worktree): `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` pass; `npm ci` from clean node_modules passes. Serve: /healthz 200, hashed asset immutable, html/sw.js no-cache, 404 for missing file.

Skipped: SK-03 vocabulary check, SK-07 CI (Guardrails). Not run: Playwright offline test (harness is the Guardrails lane); service worker precache list verified by reading `dist/sw.js` only.
Risks: `vite build --configLoader runner` is required in app builds. Interface stubs for UI primitives other than the shell are not present.
Devlog: docs/kiro/devlog.md entry SK-A.
