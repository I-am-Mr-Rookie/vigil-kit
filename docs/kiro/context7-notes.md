# Context7 notes: vite-plugin-pwa

Retrieved with Context7 on 2026-12-03. Library id `/vite-pwa/vite-plugin-pwa` (versions listed: v0.21.2, v1.1.0 to v1.3.0, v2.0.0).

Version caveat: no `package.json` in this repo lists `vite-plugin-pwa`. A decision in `tech.md` chose a hand-rolled service worker with a build-time precache manifest. These notes describe the plugin only as a reference. The docs returned were for the latest main branch, not a pinned version.

## (a) Precache self-hosted Figtree, Newsreader and Noto Sans Bengali woff2

- The plugin builds the precache list with `workbox-build`, which walks the build output folder. By default it includes only `css`, `js` and `html`. Other file types need `globPatterns`.
- Put `woff2` in `globPatterns` under `workbox` (default `generateSW` strategy) or under `injectManifest` (custom service worker strategy):

```ts
VitePWA({
  workbox: {
    globPatterns: ['**/*.{js,css,html,woff2}']
  }
})
```

- Keep `js`, `css` and `html` in the list. The docs warn that dropping them causes Workbox errors such as `non-precached-url index.html`.
- Fontsource packages are imported from JS or CSS, so Vite emits the woff2 files into `dist/assets`. The glob then picks them up.
- Doc reference:
  - https://github.com/vite-pwa/vite-plugin-pwa/blob/main/docs/guide/service-worker-precache.md ("Service Worker Precache > Precache Manifest")
  - https://github.com/vite-pwa/vite-plugin-pwa/blob/main/docs/guide/static-assets.md ("Static assets handling > globPatterns")
- Not covered by the returned docs: a size limit. Workbox has `maximumFileSizeToCacheInBytes`, but that was not in the retrieved text, so it is unverified here. Check it if a Noto Sans Bengali file is large.

## (b) `start_url` and `scope` for two apps on one origin

- The `manifest` option takes `start_url` and `scope`. The plugin's minimal-requirements page says `scope` defaults from the Vite `base` option (default `/`) when omitted.
- The SvelteKit example sets `base`, `scope` and `manifest.scope` and `manifest.start_url` to the same root (`/`).
- For two apps on one origin, each app needs its own sub-path. Per the docs, set per app: Vite `base: '/<app>/'`, `manifest.scope: '/<app>/'`, `manifest.start_url: '/<app>/'`. The docs do not show a two-app example. This is an inference from the `base` to `scope` rule, not a quoted instruction.
- The service worker registration path is `${buildBase}${filename}` in production, so the worker file sits under the app's base path and covers only that scope.
- Use `navigateFallbackDenylist` (generateSW) or `NavigationRoute` `denylist` (injectManifest) so one app's worker does not answer navigations for the other app's path.
- Current project note: `tech.md` records one Railway service per app, so each app has its own origin and `/` scope. The sub-path setup applies only if the two apps are ever served from one origin.
- Doc reference:
  - https://github.com/vite-pwa/vite-plugin-pwa/blob/main/docs/guide/pwa-minimal-requirements.md ("Web App Manifest")
  - https://github.com/vite-pwa/vite-plugin-pwa/blob/main/docs/frameworks/sveltekit.md (manifest and workbox example)
  - https://github.com/vite-pwa/vite-plugin-pwa/blob/main/docs/workbox/generate-sw.md and `docs/workbox/inject-manifest.md` (denylist)
  - https://github.com/vite-pwa/vite-plugin-pwa/blob/main/src/html.ts (registration path)

## Context7 calls

1. `resolve-library-id` (vite-plugin-pwa)
2. `query-docs` (woff2 precache)
3. `query-docs` (start_url and scope)
