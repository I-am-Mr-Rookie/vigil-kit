---
inclusion: always
---

# Clinical safety rules (non-negotiable)

Vigil Kit keeps **a record, not a diagnosis**. These rules override convenience, aesthetics, and deadlines.

## Allowed

- Recording what caregivers observe and do: timers, counts, and phases derived from dates.
- Enforcing intervals the caregiver copied from a prescription or label (the double-dose guard).
- Showing public-health guidance **quoted verbatim**, with source, locator, and link.
- Prompting to seek care, and one-tap access to verified emergency numbers.

## Forbidden

- Diagnosing, ruling out, triage scores, risk predictions, and "likely/unlikely" language.
- Reassurance: "safe", "nothing to worry about", "normal" (about this person), "no need to see a doctor", "safe after 48 hours".
- Dose amounts or calculations (mg, mL, mg/kg, "give X"); suggesting intervals; drug databases; medicine-name presets.
- Paraphrasing a warning sign in a way that changes its meaning. Inventing or rounding thresholds. Any clinical number without a source.
- Health claims about the themes, such as red or amber light helping babies sleep; the evidence is neutral ([PMC4753683](https://pmc.ncbi.nlm.nih.gov/articles/PMC4753683/)). The night palette is justified only as reduced glare for the caregiver.
- Runtime AI interpretation of symptoms.

## Thresholds

- Every clinical number lives in data with: source id, locator (page or section), verbatim quote, derivation note (how the quote gives the number), accessed date, and verification record.
- When a source gives a range, alert at the bound that fires **earliest** (for example, "4–6 hours" becomes 4 h), and say so in the derivation note.
- A rule whose quote cannot be verified against the live source does not ship.
- Caregiver-entered parameters (medicine interval, maximum doses per 24 h) have no defaults and are labeled "from your prescription/label".

## Source hierarchy

WHO → national health authorities (DGHS Bangladesh, NHS, NICE, CDC) → peer-reviewed literature → professional bodies (AAP, RCH). No blogs, forums, commercial health sites, or AI-generated summaries.

Candidate sources. **None of these quotes is verified yet**; the clinical lane verifies each one before use.

| Topic | Candidates |
|---|---|
| Dengue warning signs, phases, home care | [WHO fact sheet](https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue) · [WHO dengue case management](https://iris.who.int/server/api/core/bitstreams/5efa59c6-a79d-4b57-a1f4-35b5ea225601/content) (includes "reduced or absent urine output for 4–6 hours" and "vomiting more than 3 times a day"; leakage "typically lasts between 24 and 48 hours") · [WHO 2009 dengue guidelines](https://iris.who.int/handle/10665/44188) (defervescence definition; home care card) |
| Bangladesh | [DGHS dengue dashboard](https://dashboard.dghs.gov.bd/pages/heoc_dengue_v1.php) · DGHS national dengue clinical guideline (find the official copy; prefer official Bangla wording where it exists) · emergency number 999 and health line 16263 (confirm both on official `.gov.bd` pages) |
| Infant crying and coping | [RCH crying baby](https://www.rch.org.au/clinicalguide/guideline_index/Crying_baby_infant_distress/) · NHS pages on crying and on coping with a crying baby (find the exact page) |
| Infant fever under 3 months, wet nappies | NICE NG143 and NHS fever and breastfeeding pages (verify the exact wording and numbers) |
| Medication errors (README context) | [Pediatrics 2014](https://pubmed.ncbi.nlm.nih.gov/25332497/) · [AAP](https://www.healthychildren.org/English/news/Pages/ways-to-prevent-home-medication-errors.aspx) |

## Escalation always visible

- Dengue Vigil: "Go to hospital now" is one tap from every screen.
- Witching Hour: "Get help now" (a cited urgent-symptom list) is reachable from every screen.
- Emergency numbers appear only if verified on an official government source. Otherwise show "Call your local emergency number".

## Words

- Plain language (about grade 6): short sentences, verbs first, in English and Bangla.
- Warning signs stay verbatim in the source language. Bangla comes from an official Bangla source where one exists; otherwise it is a translation flagged **draft** until a human (Koushik) reviews it.
- Every app shows, on first run and in About, what it does, what it does not do, and "If in doubt, seek care now."
