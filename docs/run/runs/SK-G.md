# SK-G: core shell fixes
Status: DONE
Changed (skeleton only): UndoBar fmt prop (Bangla digits via formatter); HelpConfig.extras (tab link or app component); AppConfig.shell {handoff,transfer} mounts new HandoffView/TransferView tabs; day/night theme toggle in bottom bar from AppConfig.themes (meta core.theme, device preference default); AppShell helpCtx/onHelpLink/barExtra; core catalog keys (bn draft). CONTRACT.md note + api snapshot updated.
Item 5: AlertStack and UndoBar already render once in the shell; test added. Apps must drop their own copies (DV-C already did).
Not done: PlanForm/DoseSheet are not core components (apps own them). QR transfer is file only.
Item 1 note: the '?' glyph is a missing Bangla system font in the test browser, not source text (no U+FFFD or '?' in core.ts); digits were Latin, now Bangla.
Apps: not changed. To adopt: set shell flags, help.extras, themes {day,night}; DV can drop src/themeSwitch.ts.
Checks: tsc ok, eslint ok, npm test 163 pass, check:skeleton ok, check:copy ok, build ok. New test: skeleton/test/shell-extras.test.ts (5).
Not run: e2e, CI (see PR).
Devlog: appended.
