# Quote audit (CL-01, updated CL-02, CL-03)

Method: pages fetched live on 2026-12-03 (web_fetch, or Invoke-WebRequest plus text extraction; PDFs with pdftotext). A quote is `verified` only if the exact string appears in fetched text. Dashes and symbols are matched as written (UTF-8).

| Quote | Source | Verified | How |
|---|---|---|---|
| Q-001 | S-003 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-002 | S-003 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-003 | S-001 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-004 | S-001 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-005 | S-002 | yes | Full fetch twice on 2026-12-03 contained the exact string. One selective-mode fetch missed it (tool flake); not counted. |
| Q-006 | S-002 | yes | Full fetch twice on 2026-12-03 contained the exact string. |
| Q-007 | S-004 | yes | Re-checked 2026-12-03 with web_fetch (selective) on the live page; exact string with U+2265 found. (Invoke-WebRequest gets HTTP 403 from cdc.gov.) |
| Q-008 | S-004 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-009 | S-004 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-010 | S-005 | yes | Re-checked 2026-12-03 by downloading the live page with Invoke-WebRequest; exact string with U+00B0 found. |
| Q-011 | S-006 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-012 | S-006 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-013 | S-007 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-014 | S-008 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-015 | S-008 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-016 | S-009 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-017 | S-011 | yes | Downloaded the live PDF with Invoke-WebRequest on 2026-12-03, extracted text with pdftotext -layout, collapsed whitespace; exact string found. PDF is WHO 2025 "Dengue case management for primary health care and home-based care". |
| Q-018 | S-011 | yes | Downloaded the live PDF with Invoke-WebRequest on 2026-12-03, extracted text with pdftotext -layout, collapsed whitespace; exact string found. PDF is WHO 2025 "Dengue case management for primary health care and home-based care". |
| Q-019 | S-011 | yes | Downloaded the live PDF with Invoke-WebRequest on 2026-12-03, extracted text with pdftotext -layout, collapsed whitespace; exact string found. PDF is WHO 2025 "Dengue case management for primary health care and home-based care". |
| Q-020 | S-012 | yes | CL-03: live WHO/TDR 2009 PDF (copy on paho.org) downloaded 2026-12-03, pdftotext -layout, exact string found by script. Degree sign extracts as "o". |
| Q-021 | S-013 | yes | CL-03: DGHS 5th ed. 2025 PDF downloaded 2026-12-03, pdftotext, exact string found by script. English only; no Bangla text in the PDF. |
| Q-022 | S-014 | yes | CL-03: exa web_fetch_exa of https://16263.dghs.gov.bd/ on 2026-12-03; exact Bangla string present. |
| Q-023 | S-015 | yes | CL-03: exa web_fetch_exa of the national portal hotline page (bangladesh.gov.bd) on 2026-12-03; exact Bangla string present. 999.gov.bd itself still fails TLS and was not used. |
| Q-024 | S-016 | yes | CL-03: exa web_fetch_exa of nhs.uk/baby/caring-for-a-newborn/soothing-a-crying-baby/ on 2026-12-03; exact string present. |
| Q-025 | S-010 | yes | CL-03: exa web_fetch_exa of the PubMed abstract on 2026-12-03; exact string present. |
| Q-026 | S-001 | yes | Downloaded the live page with Invoke-WebRequest on 2026-12-03 and extracted text (HTML tags stripped, whitespace collapsed); exact string found. Parent list sentence: "severe abdominal pain persistent vomiting ... feeling weak". |
| Q-027 | S-001 | yes | Downloaded the live page with Invoke-WebRequest on 2026-12-03 and extracted text (HTML tags stripped, whitespace collapsed); exact string found. Parent list sentence: "severe abdominal pain persistent vomiting ... feeling weak". |
| Q-028 | S-001 | yes | Downloaded the live page with Invoke-WebRequest on 2026-12-03 and extracted text (HTML tags stripped, whitespace collapsed); exact string found. Parent list sentence: "severe abdominal pain persistent vomiting ... feeling weak". |
| Q-029 | S-001 | yes | Downloaded the live page with Invoke-WebRequest on 2026-12-03 and extracted text (HTML tags stripped, whitespace collapsed); exact string found. Parent list sentence: "severe abdominal pain persistent vomiting ... feeling weak". |
| Q-030 | S-001 | yes | Downloaded the live page with Invoke-WebRequest on 2026-12-03 and extracted text (HTML tags stripped, whitespace collapsed); exact string found. Parent list sentence: "severe abdominal pain persistent vomiting ... feeling weak". |
| Q-031 | S-001 | yes | Downloaded the live page with Invoke-WebRequest on 2026-12-03 and extracted text (HTML tags stripped, whitespace collapsed); exact string found. Parent list sentence: "severe abdominal pain persistent vomiting ... feeling weak". |
| Q-032 | S-001 | yes | Downloaded the live page with Invoke-WebRequest on 2026-12-03 and extracted text (HTML tags stripped, whitespace collapsed); exact string found. Parent list sentence: "severe abdominal pain persistent vomiting ... feeling weak". |
| Q-033 | S-001 | yes | Downloaded the live page with Invoke-WebRequest on 2026-12-03 and extracted text (HTML tags stripped, whitespace collapsed); exact string found. Parent list sentence: "severe abdominal pain persistent vomiting ... feeling weak". |
| Q-034 | S-001 | yes | Downloaded the live page with Invoke-WebRequest on 2026-12-03 and extracted text (HTML tags stripped, whitespace collapsed); exact string found. Parent list sentence: "severe abdominal pain persistent vomiting ... feeling weak". |
| Q-035 | S-001 | yes | Downloaded the live page with Invoke-WebRequest on 2026-12-03 and extracted text (HTML tags stripped, whitespace collapsed); exact string found. Parent list sentence: "severe abdominal pain persistent vomiting ... feeling weak". |
| Q-036 | S-011 | yes | Downloaded the live PDF with Invoke-WebRequest on 2026-12-03, extracted text with pdftotext -layout, collapsed whitespace; exact string found. PDF is WHO 2025 "Dengue case management for primary health care and home-based care". |
| Q-037 | S-011 | yes | Downloaded the live PDF with Invoke-WebRequest on 2026-12-03, extracted text with pdftotext -layout, collapsed whitespace; exact string found. PDF is WHO 2025 "Dengue case management for primary health care and home-based care". |
| Q-038 | S-011 | yes | Downloaded the live PDF with Invoke-WebRequest on 2026-12-03, extracted text with pdftotext -layout, collapsed whitespace; exact string found. PDF is WHO 2025 "Dengue case management for primary health care and home-based care". |
| Q-039 | S-016 | yes | CL-03: exa web_fetch_exa, NHS crying page, 2026-12-03. |
| Q-040 | S-013 | yes | CL-03: DGHS 5th ed. PDF, pdftotext, script check, 2026-12-03. |
| Q-041 | S-010 | yes | CL-03: exa web_fetch_exa, PubMed abstract, 2026-12-03. |
| Q-042 | S-010 | yes | CL-03: exa web_fetch_exa, PubMed abstract, 2026-12-03. |
| Q-B01 | S-017 | yes | CL-03: exa web_fetch_exa of the IEDCR national portal page (official Bangla), 2026-12-03; exact string present. |
| Q-B02 | S-017 | yes | CL-03: exa web_fetch_exa of the IEDCR national portal page (official Bangla), 2026-12-03; exact string present. |
| Q-B03 | S-017 | yes | CL-03: exa web_fetch_exa of the IEDCR national portal page (official Bangla), 2026-12-03; exact string present. |
| Q-B04 | S-017 | yes | CL-03: exa web_fetch_exa of the IEDCR national portal page (official Bangla), 2026-12-03; exact string present. |
| Q-B05 | S-017 | yes | CL-03: exa web_fetch_exa of the IEDCR national portal page (official Bangla), 2026-12-03; exact string present. |
| Q-B06 | S-017 | yes | CL-03: exa web_fetch_exa of the IEDCR national portal page (official Bangla), 2026-12-03; exact string present. |
| Q-B07 | S-017 | yes | CL-03: exa web_fetch_exa of the IEDCR national portal page (official Bangla), 2026-12-03; exact string present. |
