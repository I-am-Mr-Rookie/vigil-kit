# Quote audit (CL-01)

Method: each page was fetched with `web_fetch` (live, 2026-12-03), then fetched a second time. A quote is `verified` only if the exact string appears in a successful fetch. Dashes and the degree sign were matched as written.

| Quote | Source | Verified | How |
|---|---|---|---|
| Q-001 | S-003 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-002 | S-003 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-003 | S-001 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-004 | S-001 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-005 | S-002 | yes | Full fetch twice on 2026-12-03 contained the exact string. One selective-mode fetch missed it (tool flake); not counted. |
| Q-006 | S-002 | yes | Full fetch twice on 2026-12-03 contained the exact string. |
| Q-007 | S-004 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-008 | S-004 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-009 | S-004 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-010 | S-005 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found (full fetch saved to file plus selective fetch). |
| Q-011 | S-006 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-012 | S-006 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-013 | S-007 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-014 | S-008 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-015 | S-008 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-016 | S-009 | yes | Fetched twice with web_fetch on 2026-12-03; exact string found in both (or in full fetch plus selective fetch). |
| Q-017 | S-011 | **no** | UNREACHABLE: web_fetch rejects application/pdf. Candidate text comes from product.md, not seen. Rule must stay disabled. |
| Q-018 | S-011 | **no** | UNREACHABLE (PDF). Not seen. Use Q-007 instead or keep disabled. |
| Q-019 | S-011 | **no** | UNREACHABLE (PDF). Q-001 (CDC) covers the same 24–48 h number and is verified. |
| Q-020 | S-012 | **no** | UNREACHABLE: IRIS file is PDF; NCBI Bookshelf mirror (NBK143157, NBK143161) returned a reCAPTCHA page. |
| Q-021 | S-013 | **no** | UNREACHABLE (PDF, found by search only). The dghs.gov.bd home page loaded but exposes no guideline text. No official Bangla text seen. |
| Q-022 | S-014 | **no** | NOT FOUND: dghs.gov.bd home page loaded; no 16263. hsd.gov.bd loaded; no 16263. |
| Q-023 | S-015 | **no** | UNREACHABLE: TLS certificate expired. bangladesh.gov.bd loaded; no 999. Apps must show "Call your local emergency number". |
| Q-024 | S-016 | **no** | NOT FOUND: five guessed nhs.uk URLs returned 404. Only RCH (Q-014, Q-015) is verified for crying. |
| Q-025 | S-010 | **no** | UNREACHABLE: page returned a vulnerability-disclosure stub. README context only. |

