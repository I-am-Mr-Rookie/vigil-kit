# e2e harness (Playwright, Chromium only)

Run from the repo root after `npm run build`:

```
npm run e2e                 # local: serves apps/*/dist with tools/serve on :4171 (WH) and :4172 (DV)
npm run e2e:live            # live: URLs from docs/demo/LIVE-URLS.md, or E2E_WH_URL / E2E_DV_URL
E2E_APP=dengue-vigil npm run e2e      # one app (witching-hour | dengue-vigil)
npm run e2e -- network      # extra args go to Playwright
```

Browser install (once): `npx playwright install chromium`.

## Shared specs (`tools/e2e/specs`, run on both apps)

journeys (first run, help button on every tab, language persistence, delete-all) · network silence · offline after one visit · axe scan (serious/critical = fail) · mobile load (1.6 Mbps, 150 ms RTT, 4x CPU: interactive < 3 s, first-load JS < 200 KB gzip).

## App specs

Put them in `apps/<app-id>/e2e/*.spec.mjs`. They run only on that app's project, with `baseURL` set. Template:

```js
import { expect, test } from "@playwright/test";
import { openApp, startApp, watchRequests } from "../../../tools/e2e/helpers.mjs";
test("my journey", async ({ page, baseURL }) => {
  const reqs = watchRequests(page, baseURL);
  await openApp(page);
  await startApp(page);
  // ...
});
```

## Helpers (`tools/e2e/helpers.mjs`)

| Export | Does |
|---|---|
| `openApp(page)` | Goes to the app, waits for the service worker to control the page (first visit reloads once), shell, idle |
| `startApp(page)` | Taps Start on first run, waits for the tab row |
| `openSettings(page)` | Opens the last tab (Settings) |
| `firstRunStart`, `helpButton`, `navButtons`, `langButtons` | Locators. They do not depend on language |
| `watchRequests(page, baseURL)` | `{all, markLoaded(), thirdParty(), afterLoad(), afterLoadViolations()}` |
| `expectNoSeriousA11y(page, label)` | axe (WCAG 2.2 AA tags); fails on serious or critical |

Always call `openApp` instead of `page.goto`: without it a test can race the one-time reload.

Known limit: the apps show one theme, so axe scans only that theme.
