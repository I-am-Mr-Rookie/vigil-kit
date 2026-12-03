# RD-README: README, evidence map, Devpost draft text: DONE
- Changed: README.md (new), docs/kiro/evidence-map.md (new, 18 rows), docs/devpost/{story,built-with,kiro-writeup,testing-instructions,category}.md (new), devlog entry. No app, deploy script or skeleton file touched.
- Checks run: npm ci; node tools/checks/copy.mjs ok; citations ok; repo ok. A script confirmed every relative link in README, evidence map and Devpost files exists. External links read: pubmed, Daily Star, WHO, CDC, CI badge returned 200 or 203. Live /healthz on both apps returned 200. CI on main at 3afd99a: success (gh run list).
- Number checks: Daily Star text read in full (81% admitted after 3+ days, 74% died within 48 h, article dated 22 Sep 2025, so README says 2025). Pediatrics numbers taken from verified quote Q-042 and CL-03 report, not the PubMed page (fetch returned no text). 27% is "of episodes", not of errors; the product.md wording was corrected. The WHO "days 3 to 7" line was replaced with verified CDC Q-001 (24 to 48 hours).
- Counts: 51 dispatch rows in RUNS.md as of 10:45 (by lane in evidence map). Tests and budgets copied from RD-FG1 (commit 3fae357).
- Honest gaps (TODO for Koushik, in the files): no Kiro UI screenshots in docs/kiro/screens (none exist); IDE/CLI/Web comparison and custom agents; models for non-design lanes; credits; DV demo link; personal story lines; video.
- Hooks: stated as present, no real catch claimed. The VOID item is labelled a test fix.
- Skipped: Playwright check of the live apps (RD-FG1 already did), npm test/build (docs only), a check that "Settings" holds the DV language switch.
- Risk: README numbers go stale if main changes after 3fae357; re-check at freeze. Evidence-map row 13 counts will drift.
