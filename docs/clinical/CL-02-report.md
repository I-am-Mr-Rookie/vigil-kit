# CL-02 report (clinical sources)

Status: DONE. Date: 2026-12-03. Check: `node docs/clinical/check-quotes.mjs` -> ok: 38 quotes, 32 verified.

## Encoding
- Files on origin/main had no U+FFFD; Q-007 (U+2265) and Q-010 (U+00B0) were already correct. The garbling was likely a display issue.
- Re-verified both on live pages. Q-007 via web_fetch (cdc.gov gives HTTP 403 to Invoke-WebRequest). Q-010 via Invoke-WebRequest text.
- quotes.json and QUOTE-AUDIT.md are now UTF-8 without BOM, LF endings (they had a BOM).

## Warning-sign split
- Q-026 to Q-035: one record per WHO severe-symptom item, `parent_id: Q-003`. Each string was found in the live WHO fact sheet text.

## Newly verified from the WHO 2025 PDF (S-011)
Downloaded to `$env:TEMP`, text by `pdftotext -layout`, whitespace collapsed, exact string found.
- Q-017: "Reduced or absent urine output for 4–6 hours" (en dash). Earliest bound 4 h.
- Q-018: "Persistent vomiting (more than three times per day)". The word is "three".
- Q-019: "Plasma leakage in dengue typically lasts between 24 and 48 hours."
- Q-036: "Lack of clinical improvement or worsening symptoms during the period when fever subsides".
- Q-037: "seeking urgent medical attention if warning signs develop" (home-care action).
- Q-038: "Clinically significant plasma leakage occurs around defervescence".

## Not verified (stay verified:false)
- Q-020: WHO 2009 defervescence definition and home-care card. The 2009 PDF was not reached.
- Q-021: DGHS 5th edition guideline PDF (not downloaded); no official Bangla text.
- Q-022: 16263 not on dghs.gov.bd home page text.
- Q-023: 999.gov.bd fails TLS validation. TLS was not bypassed.
- Q-024, Q-025: unchanged from CL-01.

## Risks
- The PDF has "4–6 hours" next to "<0.5 mL/kg/hour" elsewhere; the app must not use that dose-like text.
- Q-007 (CDC) and Q-018 (WHO) differ in wording. The spec steward must pick one.