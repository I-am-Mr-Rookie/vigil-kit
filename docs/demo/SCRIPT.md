# Demo voiceover script (for Koushik to record)

Target: 2:35 spoken, hard limit 2:45. YouTube rule: public, under 3 minutes, shows the app on a device. The voiceover is 263 words (counted), which leaves pauses for clicks. Read it once aloud with a timer before recording. If you run long, drop the sentence about steering in shot 3 first, then the last sentence of shot 4.

Shot numbers match [`SHOT-LIST.md`](SHOT-LIST.md). Do not say anything the apps do not do. Do not call it a diagnosis tool.

## Voiceover

**[0:00 to 0:15] Shot 1. Working app first.**
"It is 3 a.m. You are tired. This is Witching Hour. One tap logs a feed. The ghost grows as time passes since the last one."

**[0:15 to 0:40] Shot 2. The problem.**
"Memory fails when it matters most. Double doses are the most common home medication error in young children: 27 percent of episodes in a Pediatrics study. In Bangladesh, 81 percent of dengue patients who died came to hospital after three or more days of fever."

**[0:40 to 1:05] Shot 3. Spec, steering, hook on screen.**
"I built this in Kiro. Five specs. Each requirement has a correctness property. Steering files forbid diagnosis, reassurance and dose amounts. A hook runs a check every time I save a file in the skeleton."

**[1:05 to 1:30] Shot 4. The skeleton story.**
"One core, two apps. The skeleton holds the event log, the cited rule engine, the dose guard, hand-over and offline storage. A build check fails if app words or clinical numbers appear in it. Each app brings only event types, cited rules, copy and a theme."

**[1:30 to 1:50] Shot 5. Dose guard, Witching Hour.**
"The caregiver types the interval from the label. A second dose too soon is blocked, with the time shown. It can be logged anyway, with a reason, and the reason goes in the hand-over."

**[1:50 to 2:15] Shot 6. Dengue Vigil.**
"Dengue Vigil is for a family watching a patient at home. It opens in Bangla or English. When the fever comes down, a 48-hour watch begins. Every alert opens the exact quote from WHO, CDC or the Bangladesh health authorities. Go to hospital now is always one tap away."

**[2:15 to 2:30] Shot 7. Offline.**
"Both apps work offline after the first visit. No account. No server holds your data."

**[2:30 to 2:40] Shot 8. Close.**
"A record, not a diagnosis. Vigil Kit. If in doubt, seek care now."

## Notes

- Say "Bangla" not "Bengali" in the Dengue Vigil line, to match the app.
- Numbers come from the README "Why this matters" section: 27 percent (Pediatrics 2014, quote Q-042) and 81 percent (DGHS via The Daily Star, 22 September 2025). Check both on screen before you say them.
- Do not use reassurance words (the list is in `.kiro/steering/clinical-safety.md`) and do not say any dose amount.
- Do not say a hook "caught" anything unless it did in this recording. See the hook moment in the shot list.
- Say the video link in the Devpost form, not in the video.
