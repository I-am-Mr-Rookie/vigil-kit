# Quote audit (CL-01, updated CL-02)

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
| Q-020 | S-012 | **no** | PARTIAL: the 2009 guideline PDF was not reached (IRIS handle is a landing page; NCBI mirror gives reCAPTCHA). The 2025 WHO booklet gave Q-036 to Q-038 instead. 2009 defervescence definition and home-care card stay unverified. |
| Q-021 | S-013 | **no** | UNREACHABLE (PDF, found by search only; not downloaded in CL-02). No official Bangla text seen. Stays unverified. |
| Q-022 | S-014 | **no** | NOT FOUND: dghs.gov.bd home page downloaded again 2026-12-03 with Invoke-WebRequest; no 16263 in the text. Stays unverified. |
| Q-023 | S-015 | **no** | UNREACHABLE: www.999.gov.bd fails TLS validation (Invoke-WebRequest, 2026-12-03). TLS was not bypassed. Apps must show "Call your local emergency number". |
| Q-024 | S-016 | **no** | NOT FOUND: five guessed nhs.uk URLs returned 404. Only RCH (Q-014, Q-015) is verified for crying. |
| Q-025 | S-010 | **no** | UNREACHABLE: page returned a vulnerability-disclosure stub. README context only. |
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
