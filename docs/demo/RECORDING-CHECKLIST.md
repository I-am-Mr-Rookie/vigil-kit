# Recording checklist

Rules from the official Kiroween page, per [`docs/run/OFFICIAL-SOURCES.md`](../run/OFFICIAL-SOURCES.md): video under 3 minutes, public on YouTube, shows the project on its device. Devpost locks 2026-12-05 04:00 (Asia/Dhaka). Aim to upload by 2026-12-04 20:00.

## Before you record

- [ ] Close other tabs and apps. Turn off notifications. Hide bookmarks and any personal tabs.
- [ ] `git pull` on `main`. Run `npm ci` once if the install is old.
- [ ] Open both live apps once and confirm they load: https://witching-hour-production-abcea114.up.railway.app and https://dengue-vigil-production.up.railway.app/watch/?lang=en
- [ ] Check `/healthz` on both returns ok.
- [ ] Use a clean browser profile or a private window, so first run shows. Clear site data for both apps if you reuse a profile.
- [ ] Read [`SCRIPT.md`](SCRIPT.md) aloud with a timer. Target 2:35.
- [ ] Do the hook trigger once off camera ([`SHOT-LIST.md`](SHOT-LIST.md), "The hook moment"). Confirm the hook fires in your Kiro IDE. If it does not, plan to show the terminal command instead.

## Sizes

| Use | Size |
|---|---|
| Phone shots (shots 1, 5, 6, 7) | A real phone screen recording, or browser device mode at 390x844 |
| Desktop shots (README, Kiro IDE) | 1920x1080 or 1280x800, browser zoom 100 percent to 125 percent |
| Final video | 1080p, 16:9. Phone clips centered or side by side with the desktop |

## Links to use on camera

- English Dengue Vigil: https://dengue-vigil-production.up.railway.app/watch/?lang=en (the language also changes from the EN | Bangla switch at the top of every screen)
- Bangla Dengue Vigil: https://dengue-vigil-production.up.railway.app/watch/?lang=bn
- Dengue Vigil home page: https://dengue-vigil-production.up.railway.app/ and demo: https://dengue-vigil-production.up.railway.app/demo/?lang=en
- Witching Hour demo night: https://witching-hour-production-abcea114.up.railway.app/?demo=1 (Dengue Vigil has its own demo at /demo/.)
- Repo: https://github.com/I-am-Mr-Rookie/vigil-kit

## Offline demo (shot 7)

1. Open the app once online and let it finish loading.
2. Phone: turn on airplane mode. Desktop Chrome: DevTools, Network, set "Offline".
3. Reload. The app must load. Log one event. Show it in the list.
4. Turn the network back on.

## Capture

- [ ] Record the screen in one pass per shot, so you can retake one shot only.
- [ ] Mouse and taps visible, no cursor jitter.
- [ ] Voiceover recorded separately in a quiet room, then laid over the clips.
- [ ] Do not show: tokens, `.env`, billing pages, other tabs with personal data.
- [ ] Do not read any dose amount aloud.

## After

- [ ] Check length under 3:00 in the YouTube Studio preview.
- [ ] Set visibility to Public. Check it plays in a private window, logged out.
- [ ] Paste the URL into the Devpost form and into `docs/devpost/category.md` (replace the TODO).
- [ ] Add the Kiro screenshots ([`KIRO-SCREENS.md`](KIRO-SCREENS.md)).
- [ ] Press Submit yourself. The run never does.
