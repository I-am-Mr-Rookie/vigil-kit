# run-wh1 capture index

Captured with Playwright (Chromium) from the built Witching Hour app (`apps/witching-hour/dist`, port 4271) and `mock/wh-app.html` (port 8091). Fixed clock 2:31 am Asia/Dhaka (same as the prototype); service worker blocked.

Names: `<screen>-<state>-<theme>-<size>-app.png` and `-proto.png`. Sizes `390x844`, `360x640`. Themes `night`, `day`. Prototype shots include a 1 px bezel (390x845, 360x641).
Screens other than Tonight use state `2h10m`. Tonight states: `tonight-fed`, `tonight-2h10m`, `tonight-6h`, `feeding-running`, `sleeping-running`.

## How the app state was made
Through the real UI with Playwright's fake clock moved between taps (8 pm to 2:31 am Asia/Dhaka, timezone set). The log matches the prototype's events: feeds, wet and dirty diapers, two sleeps, a medicine plan "Demo medicine" 240 min / 4 with one dose at 12:50 am. Each Tonight state (just fed, 6 hours, feed running, sleep running) was built in its own fresh browser context. The Medicine shot is taken after tapping "Log a dose now", which shows the Too soon block. Theme was changed in Settings (Day) and the home page was loaded in the same context so it follows the saved theme. Stills are taken with CSS animations disabled.
The prototype was driven through its own State, Theme, Size controls with Motion set to Reduced and its Jump buttons; its Google Fonts stylesheet was answered locally with the app's bundled Figtree, Fredoka and Newsreader files (no network).
The app has no birth date set, so its top row shows "Baby" with no "5 weeks". The prototype shows "5 weeks".

## Prototype gallery vs. app shots (23 gallery screens)
| # | Gallery screen | Proto file(s) | App file(s) |
|---|---|---|---|
| 1 | Home page | home-default-night-* | home-default-night-* and home-default-day-* (yes) |
| 2 | Tonight | tonight-2h10m-night-390x844 | same, -app: yes |
| 3 | Tonight, just fed | tonight-fed-night-390x844 | yes |
| 4 | Tonight, 6 hours | tonight-6h-night-390x844 | yes |
| 5 | Feed running | feeding-running-night-390x844 | yes |
| 6 | Sleep running | sleeping-running-night-390x844 | yes |
| 7 | Bottle | bottle-2h10m-night-390x844 | yes (a view inside Tonight, not a sheet) |
| 8 | Night | night-2h10m-night-390x844 | yes |
| 9 | Medicine, too soon | medicine-2h10m-night-390x844 | yes |
| 10 | Get help now | help-2h10m-night-390x844 | yes |
| 11 | More | more-2h10m-night-390x844 | yes (a sheet over Tonight in the app, a tab screen in the prototype) |
| 12 | Crying | crying-2h10m-night-390x844 | yes (a screen reached from More, not a sheet) |
| 13 | Temperature | temp-2h10m-night-390x844 | yes |
| 14 | Changing of the guard | guard-2h10m-night-390x844 | yes |
| 15 | Tonight at 360 x 640 | tonight-2h10m-night-360x640 | yes (the dashed y=384 guide is not drawn) |
| 16 | Tonight, day | tonight-2h10m-day-390x844 | yes |
| 17 | Home page, day | home-default-day-390x844-proto | home-default-day-390x844 | yes |
| 18 | Feed running, day | feeding-running-day-390x844 | yes |
| 19 | Get help now, day | help-2h10m-day-390x844 | yes |
| 20 | Medicine, day | medicine-2h10m-day-390x844 | yes |
| 21 | Settings | settings-2h10m-night-390x844 | yes |
| 22 | Tonight at 360 x 640, day | tonight-2h10m-day-360x640 | yes |
| 23 | Feed running at 360 x 640 | feeding-running-night-360x640 | yes |

Every other state x theme x size combination of the same screens is also in this folder (120 stills: 60 app, 60 proto).

## Counts
120 stills (60 app, 60 proto): 15 screen/state sets x night/day x 390x844 and 360x640. Sets: home, tonight (fed, 2h10m, 6h), feeding running, sleeping running, bottle, night, medicine, help, more, crying, temp, guard, settings. 48 motion frames (24 app, 24 proto). Tonight states other than 2h10m are shot for Tonight only.

## Gaps
- App times differ by about a minute from the prototype: the app logs a feed at its tap time, so "Feed right at 12:20 am" (prototype 12:21 am) and the 6 h state reads 6 h 20 m, last feed 8:10 pm (prototype 8:11 pm). The clock is fixed at 2:31:30 am, so "since the last feed" reads 2 h 10 m.
- Settings and the home page have no "5 weeks" age, because no birth date was entered.
- Bottle in the app is a view inside Tonight; the prototype shows a sheet. More is a sheet in the app and a tab screen in the prototype. Crying is a screen in the app and a sheet in the prototype.
- The Night list in the app also shows rows for feed starts and ends (Feed left, Feed done), and the guard screen shows plain-text lines; the prototype does not.
- Prototype shots include a 1 px bezel (390x845, 360x641). The 360 x 640 dashed guide is not drawn on either side.
- The app logs a page error (`reading 'waiting'`) because the service worker is blocked for the capture. Not a visual gap.
- Motion frames: night, 390x844, 2h10m state only.

## Motion (`motion/<transition>-<0|50|100>-<app|proto>.png`)
Every running animation and transition on the page was paused right after the trigger and set to 0, 50 and 100 percent of its own duration with `document.getAnimations()`. Frames are full screen, so a toast or the looping ghost can be visible in other transitions. Looping animations are set to a percent of one cycle.
Transitions and triggers (app / prototype): push (Hand over / Hand over), rise (Get help now), fade (Night tab), sheet-scrim (More sheet / Bottle sheet), toast (Feed left), ghost-float (no trigger; loop), event-pop (Dirty diaper / Wet diaper), row-in (Wet diaper, then Night tab / Night with the `lrow` class added by hand). 48 files.
The prototype's 200 ms removal of the outgoing screen was skipped so the old screen stays in the frames.


## Recapture
All 120 stills and 48 motion frames were captured again from the current build (same names, same layout, same counts). Gap added: the Night list shows the second sleep as 'Sleep starts' and 'Sleep · 0 min' at 2:05 am, in this capture (cause not investigated); the Night list differs from the prototype here. Motion app frames were taken with the fixed clock stepped 20 s per trigger so logs do not share a timestamp.

