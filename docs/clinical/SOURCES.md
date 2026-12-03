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
| S-010 | Pediatrics 2014, home medication errors | Journal | https://pubmed.ncbi.nlm.nih.gov/25332497/ | ok (CL-03, exa) | Q-025, Q-041, Q-042 |
| S-011 | WHO dengue case management (IRIS PDF) | WHO | https://iris.who.int/server/api/core/bitstreams/5efa59c6-a79d-4b57-a1f4-35b5ea225601/content | ok (CL-02, PDF downloaded) | Q-017, Q-018, Q-019, Q-036 to Q-038 |
| S-012 | WHO/TDR 2009 dengue guidelines (PDF copy on paho.org) | WHO | https://www.paho.org/sites/default/files/2022-08/2009-cde-dengue-guidelines-diagnosis-treatment-prevention-control.pdf | ok (CL-03, PDF downloaded) | Q-020 |
| S-013 | DGHS National Guideline for Clinical Management of Dengue, 5th ed. 2025 | DGHS | https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-cs-sylhet/2026/6/c54bd820-53e5-4e6e-ada7-7d7218ce384f.pdf (listed on the dghs.gov.bd dengue page) | ok (CL-03, PDF downloaded; English only) | Q-021, Q-040 |
| S-014 | DGHS Shasthya Batayan (health helpline 16263) | DGHS | https://16263.dghs.gov.bd/ | ok (CL-03, exa) | Q-022 |
| S-015 | National portal, emergency hotlines (999) | GoB | https://www.bangladesh.gov.bd/site/page/aaebba14-f52a-4a3d-98fd-a3f8b911d3d9/ | ok (CL-03, exa). 999.gov.bd itself fails TLS, not used | Q-023 |
| S-016 | NHS: Soothing a crying baby | NHS | https://www.nhs.uk/baby/caring-for-a-newborn/soothing-a-crying-baby/ | ok (CL-03, exa) | Q-024, Q-039 |

## Verified quotes (CL-03)

All 49 records in `quotes.json` are verified (CL-03, 2026-12-03). CL-03 added Q-020 to Q-025, Q-039 to Q-042 and the official Bangla records Q-B01 to Q-B07. Method per record is in `QUOTE-AUDIT.md`.

## Findings for the spec steward and apps

1. **999 and 16263 are now verified** (Q-023 on the national portal, Q-022 on the DGHS helpline site). 16263 is a health advice line, not an emergency line; label it so. Apps may show 999 as "Emergency (999)".
2. **Official Bangla exists** for 7 dengue warning signs (Q-B01 to Q-B07, IEDCR). Its list differs from the WHO list; pairings are by meaning (see each derivation). Keep BANGLA-DRAFT lines only where no official line exists.
3. **Bangla vomiting wording matches WHO 2025**: "??????? ???, ???? ? ????? ????" (Q-B02) and Q-018. The DGHS 5th ed. itself uses the CDC wording (?3 in 1 hr or ?4 in 6 hrs), same as Q-007.
4. **Urine 4-6 h** is now also in the DGHS guideline (Q-040) besides WHO Q-017. Earliest bound 4 h.
5. **NHS "Call 111"** in Q-011, Q-012 is UK-only. Do not show it in Bangladesh.
6. **DGHS 5th ed. has no Bangla text** in its PDF text layer.
7. **CDC and WHO disagree on critical-phase start** (3-8 vs 3-7 days). Show WHO (Q-006, Q-020).
