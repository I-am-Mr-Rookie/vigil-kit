---
inclusion: always
---

# Product: Vigil Kit

> Provenance: drafted outside Kiro on 2026-12-03 (Asia/Dhaka) as input; Kiro owns and updates it from here. See `docs/PROVENANCE.md`.

## One line

Vigil Kit is an open-source, offline foundation for night-watch caregiving apps, proven by two distinct apps: **Witching Hour** (newborn nights) and **Dengue Vigil** (watching a dengue patient at home in Bangladesh).

## The problem

At 3 a.m., tired caregivers run on memory, and memory fails exactly when it matters.

- Double doses were the most common home medication error in children: 27% of 696,937 errors (2002–2012); children under 1 were 25.2% of cases. [Pediatrics 2014](https://pubmed.ncbi.nlm.nih.gov/25332497/). Liquids are more than 80% of children's home medication errors. [AAP](https://www.healthychildren.org/English/news/Pages/ways-to-prevent-home-medication-errors.aspx)
- Dengue kills through late arrival. In Bangladesh, 81% of those who died were admitted after 3 or more days of fever, and about 74% died within 48 hours of admission. [DGHS via The Daily Star](https://www.thedailystar.net/health/disease/news/late-admission-leading-cause-dengue-deaths-3992161). 530 deaths by Nov 28, 2026. [Dhaka Tribune](https://www.dhakatribune.com/bangladesh/health/426002/shock-syndrome-behind-36%25-of-dengue-deaths)
- The cruelest dengue fact is a horror trope that is medically true: danger rises around the time the fever breaks. WHO describes a critical phase around defervescence, usually days 3–7, and plasma leakage that typically lasts 24–48 hours. [WHO fact sheet](https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue) · [WHO dengue case management](https://iris.who.int/server/api/core/bitstreams/5efa59c6-a79d-4b57-a1f4-35b5ea225601/content)
- Newborn crying commonly peaks around 6–8 weeks, when parents are most exhausted. [RCH](https://www.rch.org.au/clinicalguide/guideline_index/Crying_baby_infant_distress/)

These figures are context for the README and pitch. Any figure shown inside the apps must also pass the clinical-safety source rules.

## Users

1. Parents and caregivers of babies aged 0–3 months, often two adults alternating night shifts on separate phones.
2. Family caregivers in Bangladesh watching a dengue patient (child or adult) at home. They prefer Bangla, use mid-range Android phones with patchy data, and during outbreaks often watch several family members at once.

## The promise: a record, not a diagnosis

Log in seconds → see what is due, overdue, and why → never double-dose → never miss a warning sign → hand over cleanly → reach hospital in time. Every alert comes from a cited public-health rule the caregiver can inspect. Nothing is guessed, predicted, or generated.

## Pillars

| Pillar | Meaning |
|---|---|
| Skeleton, not skins | One domain-agnostic core: event log, cited rule engine, alerts, handoff, offline storage, night UI primitives. Each app supplies only event types, cited rules, copy, and a theme. |
| Provable safety | Safety invariants are properties tested over generated inputs. For example, the next allowed dose is never early under any event order, and a handoff never drops an open alert. |
| Cited rules | Every threshold quotes its source verbatim. "Why am I seeing this?" shows the quote and link. |
| Offline and private | No accounts, no server-side data, no trackers. Works in airplane mode; phones exchange logs directly. |
| Spooky with a purpose | The ghost timer, candlelit nights, and the moment "the fever breaks, the watch begins" make the safety-critical moments memorable. |

## Two distinct apps

- **Witching Hour**: a newborn night log for feeds, diapers, sleep, crying, temperature, and medicines with a double-dose guard. It has a ghost timer, a crying-peak curve, and a "changing of the guard" handoff, in candlelit red/amber on black.
- **Dengue Vigil**: a dengue home watch with a day-of-illness timeline and a 48-hour critical watch that opens when the fever breaks. It adds WHO warning-sign checks, urine and vomiting timers and counters, the shared double-dose guard, and one-tap "Go to hospital now" with a bilingual clinic card. It is Bangla-first, and its visual identity is clearly different from Witching Hour.

## Non-goals

Diagnosis, triage, or risk scores · dose amounts or drug databases · runtime AI/LLM features · cloud accounts or server sync · sleep training or feeding schedules · medical-device claims · replacing clinicians.

## Category and judging

Kiroween 2026, **Skeleton Crew**. The fallback is **Costume Contest** with Witching Hour alone; the build-system gate decides. The five criteria carry equal weight: Potential Impact, Technological Implementation (depth, value, and strategy of Kiro use), Design, Innovation, Presentation. A stranger must grasp the problem, audience, and value within 30 seconds of opening the README or the Devpost page.

## Success at submission

Both apps are live, installable, and offline-capable. All P0 requirements of every spec are met, the property tests are green, the README carries a genuine Kiro evidence map, and the Devpost draft is filled. Koushik only records the voiceover, uploads the video, and presses Submit.

## Voice and copy

- Use plain, concrete words, short sentences, and verbs first. No hype words ("revolutionary", "seamless") and no medical claims.
- No em dashes in UI text, the README, or Devpost text.
- Say what the apps do for a caregiver, not what they are built with.
