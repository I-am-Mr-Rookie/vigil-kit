# Devpost: testing instructions for judges (DRAFT)

No login. No account. No payment. Both apps work in a clean browser.

## Try the apps

1. Open https://witching-hour-production-abcea114.up.railway.app on a phone, or on a laptop (it shows a phone-width app in the middle).
2. First run shows what the app does, what it does not do, and "If in doubt, seek care now". Continue.
3. Tap a one-tap log button, then Undo. Open the Medicine tab, enter an interval and a daily maximum from a made-up label, log a dose, then try a second dose too soon. It is blocked and shows the time. "Log it anyway" asks for a reason and records the dose as an override, which the hand-over lists.
4. Tap "Get help now". It shows cited quotes with a source link.
5. Open https://dengue-vigil-production.up.railway.app/ for the home page and tap Open the watch, or go straight to https://dengue-vigil-production.up.railway.app/watch/?lang=en for English (or `?lang=bn` for Bangla). For a ready-made story, open https://dengue-vigil-production.up.railway.app/demo/?lang=en (Day 4, the fever breaks; nothing is saved). The EN | Bangla switch at the top of every screen changes it later. Set who is sick and the start day. On Home, tap "Fever came down" to start the 48-hour watch. Try the warning-sign check and "Go to hospital now" (clinic card).
6. Turn on airplane mode after the first load and reload. The apps still work.

Witching Hour has a demo night at `/?demo=1`. Dengue Vigil has its own demo at `/demo/` (step 5).

## Run it yourself

Needs Node 24.18.0 and npm 11.

```
npm ci
npm test
npm run build
npm run preview:wh
```

More commands are in the [README](../../README.md). Property tests at full size: `npm run test:full`.

## Notes

- Bangla text that is not an official quote is a DRAFT translation.
- The apps record what the caregiver sees and does. They do not diagnose.
- Live checks run every 6 hours: [`.github/workflows/live-smoke.yml`](../../.github/workflows/live-smoke.yml).
