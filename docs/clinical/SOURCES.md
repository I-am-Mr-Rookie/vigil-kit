# Source registry (CL-01)

Fetched 2026-12-03 with `web_fetch` only. Status: **ok** = page loaded and quotes checked. See `QUOTE-AUDIT.md` and `quotes.json`.

| ID | Source | Body | URL | Status | Used for |
|---|---|---|---|---|---|
| S-001 | WHO fact sheet: Dengue and severe dengue | WHO | https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue | ok | Q-003, Q-004 |
| S-002 | WHO Q&A: Dengue and severe dengue | WHO | https://www.who.int/news-room/questions-and-answers/item/dengue-and-severe-dengue | ok | Q-005, Q-006 |
| S-003 | CDC: Clinical Features of Dengue | CDC | https://www.cdc.gov/dengue/hcp/clinical-signs/ | ok | Q-001, Q-002 |
| S-004 | CDC: Clinical Care of Dengue | CDC | https://www.cdc.gov/dengue/hcp/clinical-care/index.html | ok | Q-007, Q-008, Q-009 |
| S-005 | NICE NG143: Fever in under 5s, Recommendations | NICE | https://www.nice.org.uk/guidance/ng143/chapter/Recommendations | ok | Q-010 |
| S-006 | NHS: High temperature (fever) in children | NHS | https://www.nhs.uk/conditions/fever-in-children/ | ok | Q-011, Q-012 |
| S-007 | NHS: Breastfeeding, is my baby getting enough milk? | NHS | https://www.nhs.uk/baby/breastfeeding-and-bottle-feeding/breastfeeding-problems/enough-milk/ | ok | Q-013 |
| S-008 | RCH: Unsettled or crying babies | RCH | https://www.rch.org.au/clinicalguide/guideline_index/Crying_baby_infant_distress/ | ok | Q-014, Q-015 |
| S-009 | AAP HealthyChildren: Ways to Prevent Children's Medication Errors at Home | AAP | https://www.healthychildren.org/English/news/Pages/ways-to-prevent-home-medication-errors.aspx | ok | Q-016 (README context) |
| S-010 | Pediatrics 2014, home medication errors | Journal | https://pubmed.ncbi.nlm.nih.gov/25332497/ | **unreachable** (stub page) | Q-025 |
| S-011 | WHO dengue case management (IRIS PDF) | WHO | https://iris.who.int/server/api/core/bitstreams/5efa59c6-a79d-4b57-a1f4-35b5ea225601/content | **unreachable** (PDF not supported) | Q-017, Q-018, Q-019 |
| S-012 | WHO 2009 dengue guidelines | WHO | https://iris.who.int/handle/10665/44188 | **unreachable** (PDF; NCBI mirror blocked by reCAPTCHA) | Q-020 |
| S-013 | DGHS National Guideline for Clinical Management of Dengue, 5th ed. 2025 | DGHS | PDF on DGHS file storage, found by search (see `quotes.json` Q-021) | **unreachable** (PDF) | Q-021 |
| S-014 | DGHS home page and Health Services Division home page | DGHS/HSD | https://dghs.gov.bd/ , https://hsd.gov.bd/ | loaded, **no 16263 found** | Q-022 |
| S-015 | National emergency service 999 | GoB | https://www.999.gov.bd/ | **unreachable** (expired TLS certificate) | Q-023 |
| S-016 | NHS page on coping with a crying baby | NHS | not found (5 guessed URLs gave 404) | **not found** | Q-024 |

## Verified quotes (16)

Q-001 to Q-016 are verified. Each is an exact string found on a live page fetched twice on 2026-12-03.

## Not verified (9): rules using these must stay disabled

| Quote | Topic | Why |
|---|---|---|
| Q-017 | Urine output 4–6 h | WHO PDF cannot be fetched |
| Q-018 | Vomiting more than 3 times a day | WHO PDF cannot be fetched. Verified CDC wording differs (Q-007) |
| Q-019 | WHO leakage 24–48 h | PDF. CDC Q-001 gives the same number and is verified |
| Q-020 | WHO 2009 defervescence and home-care card | PDF and CAPTCHA |
| Q-021 | DGHS guideline and Bangla wording | PDF, no official Bangla text seen |
| Q-022 | Health line 16263 | Not on the official pages loaded |
| Q-023 | Emergency 999 | Official site certificate expired |
| Q-024 | NHS crying coping | URL not found |
| Q-025 | Pediatrics 2014 figure | Page unreachable |

## Findings for the spec steward and apps

1. **Vomiting rule differs.** Verified CDC text is "≥3 episodes in 1 hr. or ≥4 episodes in 6 hrs." (Q-007), not "more than 3 times a day".
2. **Urine 4–6 h is unverified.** Disable the urine alert, or get the WHO text another way.
3. **No verified emergency numbers.** Show "Call your local emergency number" (clinical-safety rule).
4. **NHS "Call 111"** in Q-011 and Q-012 is UK-only. Do not show it to users in Bangladesh.
5. **CDC and WHO disagree on critical-phase start** (3-8 vs 3–7 days). Show WHO (Q-006) if a number is needed.
6. **Tool limit.** `web_fetch` cannot read PDFs. A human or a PDF-capable tool must verify S-011, S-012 and S-013.
