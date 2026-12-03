# CL-03 report (clinical sources)

Status: DONE. Date: 2026-12-03. Check: `node docs/clinical/check-quotes.mjs` -> ok: 49 quotes, 49 verified.

## Verified now (was unverified)
- Q-020 WHO 2009 defervescence: "Around the time of defervescence, when the temperature drops to 37.5-38oC or less ... usually on days 3-7 of illness". PDF (WHO/TDR copy on paho.org) downloaded, pdftotext, script check. The degree sign extracts as "o".
- Q-021 DGHS 5th ed. 2025 home-care return sentence. PDF downloaded, script check. Q-040 (new): "Reduced urine output for the last 4-6 hours" from the same list (do not use the mL text beside it).
- Q-022 16263: Bangla text on https://16263.dghs.gov.bd/ (exa fetch). It is a health advice line, not an emergency line.
- Q-023 999: national portal hotline page on bangladesh.gov.bd (exa fetch). 999.gov.bd still fails TLS; not used, TLS not bypassed.
- Q-024 NHS coping (+ Q-039 never shake) from nhs.uk/baby/caring-for-a-newborn/soothing-a-crying-baby/ (exa fetch).
- Q-025 Pediatrics 2014 (27.0% twice; Q-041 under 1 year 25.2%; Q-042 696,937 children under 6). Exa fetch of PubMed. Counts children, not errors. AAP Q-016 was already verified.

## Official Bangla found
- Q-B01 to Q-B07: IEDCR (Govt. of Bangladesh) warning-sign list, https://iedcr.portal.gov.bd/site/page/9febfd4b-6451-4ae4-a31d-d18296cc1aba (exa fetch, page updated 1 Jul 2024).
- Q-B02 "ক্রমাগত বমি, দিনে ৩ বারের বেশী" matches WHO Q-018 (more than three per day).
- Pairing to English items is by meaning (`en_related`), not exact translation. IEDCR's list differs from WHO's. Koushik or a clinician should confirm.
- Still no official Bangla for: rapid breathing, blood in vomit or stool, very thirsty, pale and cold skin, feeling weak, urine sign, critical-phase text, clinic card. Those stay DRAFT in BANGLA-DRAFT.md.
- DGHS 5th ed. PDF has no Bangla text (0 Bangla characters). It mentions a Bengali annexure not in the text layer.

## Not verified
- None left in quotes.json. DGHS 4th ed. (old.dghs.gov.bd) was unreachable; not needed.

## Method and exa count
- exa calls: 11 (5 web_search_exa, 6 web_fetch_exa; two fetches were multi-URL). Run total before CL-03 unknown to this item; add 11.
- PDFs: Invoke-WebRequest + pdftotext -layout + whitespace collapse + exact-string script check (as CL-02). The DGHS 5th ed. URL was found by CL-02 and via exa search.
- Files UTF-8 no BOM, no U+FFFD.

## Risks
- Source copies: Q-020 is a WHO publication hosted by PAHO. Q-021 is hosted on a government object-storage link, listed on dghs.gov.bd.
- CDC (Q-007), WHO (Q-018) and DGHS 5th ed. vomiting wording differ. Spec steward must pick one.
