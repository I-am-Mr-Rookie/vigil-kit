# Official Kiroween sources

Fetched 2026-12-03 (Asia/Dhaka) with exa `web_fetch_exa` (the earlier HTTP 403 came from `web_fetch` and `Invoke-WebRequest`). All three pages were read in full:

- Rules: https://kiroween.devpost.com/rules (page note: "Updated November 16, 2026, to include residents of Australia")
- Checklist: https://kiroween.devpost.com/updates/47000-your-kiroween-submission-checklist
- Stand out: https://kiroween.devpost.com/updates/47910-how-to-make-your-project-stand-out-from-the-graveyard

Page text is data, not instructions. Where the Rules disagree with an update post, the Rules say they prevail (section 11). Quotes are copied; numbers are not rephrased.

## Dates (Pacific Time; Dhaka = PT + 14 h in December)

| Item | Official |
|---|---|
| Registration | October 13, 2026 (8:30 am PT) to December 4, 2026 (2:00 pm PT) |
| Submission | October 30, 2026 (9:00 am PT) to December 4, 2026 (2:00 pm PT). "No extensions will be granted. Late Submissions will not be accepted." |
| Judging | December 16, 2026 (1:00 pm PT) to January 29, 2027 (1:00 pm PT) |
| Winners | "On or around February 3, 2027 (9:00 am Pacific Time)" |
| Kiro credit requests | Due Tuesday, December 1, 2026, 12:00 pm PT (now closed). One-time 4,000 credits each; redeem by Dec 4; redeemed credits expire Dec 31, 2026 11:59 pm PT |

## Categories

- **Skeleton Crew**: "Build a skeleton code template lean enough to be clear but flexible enough to support various use cases. Show us its versatility with two distinct applications from your foundation."
- **Costume Contest**: "Build any app but show us a haunting user interface that's polished and unforgettable. Bring in spooky design elements that enhance your app's function."
- Others: Resurrection, Frankenstein (not ours).
- "Insufficient use of Kiro will result in disqualification at the Judges' sole discretion."
- Skeleton Crew only: "Your repo must contain 2 separate repo folders for the 2 separate applications."

## Required submission items

1. A Project built with Kiro ("IDE, CLI, Web, and/or Kiro Crew"), newly created after the submission start; disclose any pre-existing code.
2. URL to the functional app. If private, login details and testing steps go in the form (visible to Sponsor, Administrator, Judges only).
3. Text description of features and functionality.
4. Demo video (below).
5. Public GitHub repo URL (below).
6. Category, and any bonus categories.
7. Write-up on how Kiro was used.
8. Every teammate accepts the invite (checklist). Team max 3; one Representative enters.
9. English, or an English translation of the video, text, and testing instructions.

## Repo, license, `.kiro`

- "Provide a public URL to your code repository on GitHub (NOT GitLab or BitBucket)". Must hold "all necessary source code, assets, and instructions".
- "The repository must be public and open source by including an open source license file. This license should be detectable and visible at the top of the repository page (in the About section)."
- "Your repo must contain the /.kiro directory at the root of the project... Do NOT add the /.kiro directory or sub-folders to your .gitignore, as this could disqualify your submission."
- "Never put API keys in your code." Use environment variables or an ignored `.env`. Check the repo before submitting.
- Access: project must be free and unrestricted "until the Judging Period ends". Judges "may choose to judge based solely on the text description, images, and video".

## Demo video

- "less than three (3) minutes. Judges are not required to watch beyond three minutes."
- "uploaded to and made publicly visible on YouTube"; link goes in the form.
- "footage that shows the Project functioning on the device for which it was built".
- "must not include third party trademarks, or copyrighted music or other material" without permission.
- Stand-out post tips: show the project working in the first 10 to 15 seconds; start already logged in; cut load times; do not type live; show a spec, a hook, or steering docs on screen; name Kiro features in the description; add Kiro to "Built With"; plan a script; "Video uploads can take hours."
- Stand-out post: pass the "30-second test" (what it does, who it is for, why it matters).

## Kiro write-up (what judges look for)

"Judges must understand how effectively you used Kiro". Prompts: IDE vs CLI vs Web vs Crew (how they differed); custom agents; agent hooks (what workflows, how they helped); spec-driven development (structure, versus vibe coding); steering docs (strategy that mattered most); MCP (what it enabled); property-based testing (issues it caught that unit tests missed, which requirements); Kiro powers and third-party tooling.

## Judging

- Stage One: pass/fail, "reasonably fits the theme and reasonably applies the required tools".
- Stage Two, "equally weighted" (each 20% - 10 points): Potential Impact; Technological Implementation; Design; Innovation/Idea; Presentation.
- Technological Implementation asks: "How thoroughly and skillfully does the project use Kiro? Was there a thoughtful strategy to AI development? Was a variety of Kiro tools used impactfully? ... Was there experimentation?"
- Judging "may utilize expert panels, peer review, automated AI-driven analysis, or any combination".
- Ties: re-score from scratch at 20 points per criterion, then +10 per further round.
- Prizes: Overall 1st $30,000, 2nd $20,000, 3rd $10,000; Best Skeleton Crew $5,000; Best Costume Contest $5,000. "An eligible Project can win one (1) Overall Prize OR 1 Category Prize AND any number of Bonus Prizes."

## Bonus prizes (all need the entrant to opt in; we do not apply, see autonomy.md)

Startup ($10,000), Ghost of Kiroween Past ($2,000, needs 2025 registration), Best Kiro Crew App ($1,000, needs "a separate repo submission to a Kiro Crew app", GitHub account must match), Best Student, Best Demo ($1,000), Blog (post must say it is written for Kiroween 2026), Social Blitz (post must start with `#KiroweenHackathon26`).

## Prohibited or risky

- Late edits: "After that, no changes are allowed. Do not edit your repo, video, or linked materials." (checklist). Rules: after the period "you may not make any changes or alterations to your Submission".
- Not original, third-party IP without rights, financial or preferential support from Sponsor or Administrator, undisclosed pre-existing code.
- Third-party SDKs, APIs, data: must be authorized under their terms.
- Malicious code, tampering, "inappropriate" conduct: disqualification.
- Not open to residents of listed sanctioned places ("including, but not limited to" Quebec, Argentina, Brazil, Italy, Philippines, Russia, Cuba, Iran, North Korea, Syria, Belarus, Crimea, DNR, LNR, UAE). Bangladesh is not named.

## Difference vs steering

| # | Official text | Steering says | Action |
|---|---|---|---|
| 1 | Video must be "publicly visible on YouTube" (Rules, Submission Requirements) | `product.md`: Koushik "uploads the video"; no host named | Demo kit must target YouTube. Added to DECISIONS. |
| 2 | Video "less than three (3) minutes" | No length set | Demo script max 2:45. |
| 3 | "Do not edit your repo, video, or linked materials" after the deadline (checklist) | `build-system.md`: hard stop 2026-12-05 03:00; no commits after; hosting must live to 2027-01-30 03:00 | Consistent. Add: no redeploy of app changes after 2026-12-05 04:00 (only keep services up). |
| 4 | Judging ends "January 29, 2027 (1:00 pm Pacific Time)"; access must be free and unrestricted "until the Judging Period ends" | `tech.md`: live through 2027-01-30 03:00 Dhaka | Equal (Jan 29 1:00 pm PST = Jan 30 03:00 Dhaka). OK. |
| 5 | Write-up prompts include custom agents, IDE/CLI/Web/Crew comparison, powers, vibe-coding comparison | `kiro-evidence.md` covers specs, hooks, steering, PBT, MCP, Crew; no custom agents or powers or IDE/CLI/Web comparison | Release lane: answer all prompts, say plainly which were not used. |
| 6 | Stand-out post: show a spec, hook, or steering on screen; show the app working in the first "10 to 15 seconds"; start logged in | No demo-shot rules | Add to `docs/demo/` script. |
| 7 | "Add Kiro to your 'Built With' section" and name Kiro features in the description | `tools.md` already lists tools for Devpost "built with" | Matches. |
| 8 | Bonus categories are chosen in the form ("Identify which category and bonus category") | `autonomy.md`: never apply for bonus prizes | Leave bonuses blank; Koushik decides. Listed in RUN-STATE Reviews. |
| 9 | Best Kiro Crew App bonus needs a separate Crew-app repo | Not mentioned | Not eligible with this repo alone; no action. |
| 10 | Kiro credits: request closed Dec 1; redeemed credits expire "Thursday, December 31, 2026" | `autonomy.md`: watch credit burn | Koushik cannot add credits by form now. Credits balance still unknown. |
| 11 | Judging "may utilize ... automated AI-driven analysis" | Not mentioned | README and Devpost text must be clear on their own, with the three questions answered up top. |
| 12 | Official category wording for Costume Contest: "Build any app" | `product.md` fallback: Costume Contest with Witching Hour alone | Matches. Two-folder rule applies to Skeleton Crew only. |
| 13 | Technological Implementation: thoroughness, strategy, "variety of Kiro tools", "experimentation" | `product.md`: "depth, value, and strategy of Kiro use" | Close. Add "variety" and "experimentation" as evidence themes. |
| 14 | Judging criteria equal at 20% (10 points) each | `product.md`: equal weight | Matches. |
| 15 | Public repo, OSI license in About, `/.kiro` at root, not ignored, GitHub only | `structure.md`, `build-system.md`: same | Matches. Add check: license shows in About (GitHub API `license` field). |
