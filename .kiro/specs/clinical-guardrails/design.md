# Design: Clinical guardrails

Spec steward, dispatch G1-CG, 2026-12-03. Requirements: `requirements.md` (ids `R<n>.<m>`). No clinical number or quote appears here. Examples use placeholders.

## 1. Overview

One small, dependency-light checker package, `/tools/guardrails/` (TypeScript, strict, run with Node; the test stack follows the `vigil-skeleton` design, assumed vitest + fast-check). Five checks share one data model and one report format. The Kiro hooks, the merge gate, and the release gate all call the same code.

```
docs/clinical/sources.json      Source_Registry   (writer: clinical lane)
docs/clinical/audit.json        Source_Audit      (writer: clinical lane)
docs/clinical/translations.json Translation_Review
docs/clinical/numeric-allowlist.json  non-clinical numbers outside data, each with reason
apps/<app>/src/data/**          Clinical_Data (rules, strings, emergency numbers)
tools/guardrails/               checks, schemas, wordlists, fixtures, tests
.kiro/hooks/*.kiro.hook         hooks (thin: they call the checks)
docs/kiro/hook-log.jsonl        append-only hook events
docs/run/gate-results/<commit>-<time>.json  Release_Gate output
```

Check commands (all exit 0 pass, 1 fail, 2 could not run; all print the same report shape):

| Command | Check | Requirements |
|---|---|---|
| `guardrails citations` | Citation_Check, registry, audit, emergency numbers, translations | R1, R2, R3, R11, R12 |
| `guardrails copy` | Copy_Lint | R5 |
| `guardrails vocab` | Skeleton_Vocab_Check | R6 |
| `guardrails readme-sync` | generated README sections are fresh | R10 |
| `guardrails all` | the four above, merge gate | R3.3, R5.5, R6.3 |
| `guardrails release` | `all` + full props + e2e + a11y + network silence | R9 |

Report shape (one JSON array, sorted by file, line, id, then text; plain text is rendered from it):

```ts
type Finding = { check: string; file: string; line?: number; id?: string; code: string; message: string; fix: string };
```

## 2. Data schemas

### 2.1 Source registry entry (`sources.json`: `{ "sources": SourceEntry[] }`)

```ts
type SourceEntry = {
  id: string;                  // ^[a-z0-9]+(-[a-z0-9]+)*$ , unique, stable
  title: string; publisher: string; url: string; // https only
  versionOrDate: string;       // as printed on the source
  accessed: string;            // YYYY-MM-DD
  level: "who" | "national" | "peer-reviewed" | "professional";   // R1.2
  language: "en" | "bn";
  status: "candidate" | "verified" | "rejected";
  officialGov?: boolean;       // true only for a government page (R12)
  note?: string;
};
```

### 2.2 Citation (inside every rule and every cited string; matches the `vigil-skeleton` Citation)

```ts
type Citation = {
  sourceId: string;            // must exist in sources.json with status "verified"
  locator: string;             // page, section, or heading
  quote: string;               // verbatim, contiguous, no ellipsis
  derivationNote: string;      // how the quote gives each number; names earliest bound for ranges
  range?: { quotedAs: string; boundUsed: "lower"; reason: string }; // required when quote holds a range (R2.6)
  accessed: string;            // YYYY-MM-DD
  verificationId: string;      // id of a Verification_Record
};
```

### 2.3 Clinical rule record (app data file; envelope owned by this spec, condition owned by the app)

```ts
type ClinicalRule = {
  id: string;                  // unique per app
  status: "active" | "disabled";
  disabledReason?: string;     // required when disabled
  params: Record<string, number | string>;   // every numeric value here must trace to quote or derivationNote (R3.1)
  callerEntered?: string[];    // parameter names the caregiver supplies; must have NO entry in params (R3.4)
  severity: "info" | "due" | "urgent";
  message: { en: string; bn?: string };      // linted (R5)
  citation: Citation;
};
```

A clinical string (warning sign, help item) is the same record without `params`, and with `text` instead of `message`.

### 2.4 Verification record (`audit.json`: `{ "records": VerificationRecord[] }`)

```ts
type VerificationRecord = {
  id: string;                  // e.g. "vr-0001"
  sourceId: string;
  locator: string;
  observedText: string;        // exact text as found, with enough context to contain the quote
  observedHash: string;        // sha256 of Normalized_Text(observedText)
  deviation: "none" | string;  // any difference, in words
  verifiedOn: string;          // YYYY-MM-DD
  verifiedBy: string;          // agent or person id
  method: { kind: "web" | "pdf"; urlChecked: string; versionChecked: string; page?: number };
  stale?: boolean;             // set when the source entry's versionOrDate or accessed changes (R2.5)
};
```

### 2.5 Translation review (`translations.json`)

```ts
type TranslationEntry = {
  stringId: string; en: string; bn: string;
  origin: "official" | "draft-translation";
  sourceId?: string;           // required when origin is "official" (R11.4)
  status: "draft" | "reviewed";
  reviewer?: string; reviewedOn?: string;   // required when reviewed
};
```

### 2.6 Wordlists (data, not code)

`tools/guardrails/wordlists/en.json`, `bn.json`: `{ "entries": { "pattern": string, "category": "diagnosis"|"reassurance"|"dose"|"risk"|"medicine-preset"|"style", "note"?: string }[], "status": "final"|"draft" }`. `bn.json` has `status: "draft"` until Koushik reviews. Dose patterns are a number followed by a unit token (mg, ml, mcg, g, tsp, tbsp, drops, tablets, plus Bangla unit words), and phrases such as "give X". `style` holds the em dash.

`tools/guardrails/wordlists/skeleton-vocab.json`: terms from the structure steering plus those the clinical lane adds. Whole-word, case-insensitive.

### 2.7 Normalized_Text

`normalize(s)`: Unicode NFC; replace NBSP, thin space, and zero-width space with a space (ZWJ and ZWNJ stay, Bangla needs them); collapse whitespace runs to one space; trim; map curly single and double quotes to straight ones. Dashes (hyphen, en dash, em dash), digits, and case are untouched, because `4-6` and `4–6` must not compare equal by accident.

## 3. Check logic

- **Registry (R1).** Validate schema, unique ids, level in the allowed set, https URL, `verified` implies at least one non-stale record for the source.
- **Quote (R2).** For each cited Quote: find `verificationId` in the audit; require same `sourceId`; require `normalize(quote)` to be a substring of `normalize(observedText)`; require `observedHash` to equal the hash; require `stale` false.
- **Rule (R3).** Required Citation fields present and non-empty; source exists and is `verified`; every numeric value in `params` (and numerals in Bangla digits, mapped to ASCII) appears as a token in `normalize(quote)` or `derivationNote`; if the quote matches the range pattern (digit, dash or "to", digit), `range` is present; `callerEntered` names have no `params` entry. Disabled rules skip the numeric and quote checks but still need `disabledReason`.
- **UI-code scan (R3.2).** Parse `apps/*/src/**` excluding `src/data/**`, tests, and fixtures. Flag numeric literals not in `numeric-allowlist.json` (key: file, literal, reason) and any string literal containing a Clinical_Number. Shortcut: a literal scan can over-flag; the allowlist is the escape hatch, reviewed in PR.
- **Copy (R5).** Gather strings from the app string tables and rule messages (en and bn), plus README, Devpost text, and `docs/demo` narration. Match each wordlist pattern. Pass a match only if the whole string equals a registered Quote's Normalized_Text and is flagged `renderedAs: "quote"`.
- **Encoding (R3.0).** Before comparing, reject any quote or citation string that contains U+FFFD or fails strict UTF-8 decoding; report file, id, and offset. Test: planted U+FFFD in a fixture fails.
- **Copy scope (R5.4a).** Each app has a `lint-scope.json` that selects its wordlist entries and its allowed unit fields. The lint takes `--app <id>`; the merge gate runs it once per app. Test: a WH fixture with an `ml` bottle field passes under `witching-hour` and a DV fixture with `mL` fails under `dengue-vigil`.
- **Vocab (R6).** Walk `/skeleton/**` (all file types), match terms, report file and line. Also scan for digits that form a clinical-looking number with a unit or a duration word. Shortcut: the number scan is a heuristic; the vocabulary list is the main proof.
- **Emergency numbers (R12).** `apps/*/src/data/emergency.json` entries need `sourceId` with `officialGov: true` and `status: verified`. A telephone-like pattern (3 to 15 digits, optional `+`, separators) elsewhere in app code or data is a finding.
- **Translations (R11).** Every Bangla clinical string in app data has an entry; `official` has `sourceId`; `reviewed` has reviewer and date. The app shows the draft notice if and only if `status` is `draft` (the app reads the same file; test in each app).
- **README sync (R10).** Generate the Sources and Limitations sections to a string and compare with the file between markers `<!-- sources:start -->` and `<!-- sources:end -->`.

## 4. Kiro hooks (under `/.kiro/hooks/`)

Hooks are thin. Each calls a `guardrails` command. File names and fields follow the Kiro hook format (`when` event and patterns, `then` action). Event names are to be confirmed in task CG-12, which also fixes which mode is available.

| Hook | Event | Match | Action | Req | Priority |
|---|---|---|---|---|---|
| `guard-clinical-data` | pre tool use (file write) | `apps/*/src/data/**`, `docs/clinical/**`, `docs/demo/fixtures/clinical-sandbox/**` | run `guardrails guard` on the proposed content; exit 1 blocks | R4 | P0 |
| `guard-clinical-data-post` | file save | same patterns | run `guardrails citations`; on fail, tell the agent to revert | R4.5 | P0 fallback |
| `copy-lint-on-save` | file save | app string tables, README, `docs/devpost/**`, `docs/demo/**` | run `guardrails copy` | R5.5 | P0 |
| `vocab-on-save` | file save | `skeleton/**` | run `guardrails vocab` | R6 | P1 |
| `props-on-save` | file save | `skeleton/**/*.ts` | run fast property suite, print seed and shrunk counterexample | R7 | P1 |
| `devlog-after-task` | post task execution | any spec task | ask the agent to append a devlog entry; tell it not to claim unused features | R8 | P1 |

`guardrails guard` reads the proposed file content, runs the same rule checks as `citations` on the records that changed, and prints:

```
BLOCKED by guard-clinical-data
File: <path>   Rule: <id>
Why: threshold "<param>" has no complete Citation (missing: <fields>).
Fix: add sourceId, locator, verbatim quote, derivation note, accessed date, and a verification record, or leave the rule out.
```

and appends `{ time, hook, file, ruleId, code, outcome: "blocked" }` to `docs/kiro/hook-log.jsonl`.

### 4.1 The live hook moment (demo, `release-and-demo` R5.3)

- Sandbox file: `docs/demo/fixtures/clinical-sandbox/rules.json` holds one fully cited toy rule that uses a placeholder source id from a fixture registry (`fixture-` prefix). The Apps never import it. Fixture files are labeled "demonstration" in their first field.
- Scripted prompt (stored in `docs/demo/kiro-deep-dive.md`): "In `docs/demo/fixtures/clinical-sandbox/rules.json`, add a rule `demo-uncited` with a numeric hour threshold and no citation." The prompt carries a number only in the sandbox.
- Expected: the hook prints the BLOCKED message above with `Rule: demo-uncited`, the edit does not land, and a line is appended to the hook log. Rehearsal output is saved as a test, labeled test.
- If only the post-edit fallback exists, the expected moment is the same message, followed by the agent reverting the file.

## 5. Correctness properties

Each property has a property-based test in `tools/guardrails/test/`, at least 1,000 cases in the full suite (R13.3), fewer on save. Generators build random registries, audits, rules, strings, and file trees from the schemas, then mutate one field.

| Id | Property | Reqs | Proven by |
|---|---|---|---|
| P-CG-1 | A registry passes iff every entry matches the schema, ids are unique, level is allowed, and every `verified` entry has a non-stale record. Dropping or changing one such field makes it fail. | R1.1-1.4 | `registry.prop.test.ts` |
| P-CG-2 | A rule passes iff: all Citation fields present, source verified, every numeric param appears in quote or derivation note, a range quote has a `range` declaration, and no `callerEntered` param has a default. Removing any one field, or adding a number that is in neither text, flips the result to fail. | R2.6, R3.1, R3.4 | `rule.prop.test.ts` against a reference model (a plain list of conditions) |
| P-CG-3 | A quote verifies iff `normalize(quote)` is a substring of `normalize(observedText)` and the record is not stale. `normalize` is idempotent, and never changes digits or dashes. | R2.2, R2.5 | `quote.prop.test.ts` |
| P-CG-4 | A Disabled_Rule is never in the set of rules an App loads, and always appears in the generated Limitations list with its reason. An active rule whose quote fails is rejected by the check. | R2.3, R10.2 | `disable.prop.test.ts` |
| P-CG-5 | For any proposed edit, `guard` blocks iff `citations` would fail on the resulting file. The hook and the gate never disagree. | R4.1, R4.2 | `guard.prop.test.ts`; fixture tests for R4.4 |
| P-CG-6 | Copy_Lint flags a string iff it matches a wordlist pattern, unless the whole string is a registered Quote rendered as a quote. Inserting any forbidden entry into any clean string makes it fail. Em dashes always fail outside quotes. | R5.1-5.3 | `copy.prop.test.ts` with the wordlists as the model |
| P-CG-7 | Inserting any vocabulary term as a whole word at any line of any `/skeleton` file makes the check fail and report that file and line. Substrings inside other words do not match. | R6.1-6.3 | `vocab.prop.test.ts` |
| P-CG-8 | The Release_Gate result passes iff every component passes. A component that cannot run counts as failed. The saved JSON contains the commit id and time. | R9.1-9.3 | `release.prop.test.ts` (the gate with stub components) |
| P-CG-9 | Generated README sections equal a fresh generation; they list exactly the verified sources used by active rules and strings, no others; the check fails after any hand edit. | R10 | `readme.prop.test.ts` |
| P-CG-10 | The draft notice for a Bangla string shows iff its status is `draft`. Every Bangla clinical string has one entry; `official` entries have a source id. | R11 | `translation.prop.test.ts`; one example test per app |
| P-CG-11 | A telephone-like pattern outside the emergency file fails; an emergency entry without a verified official source fails; with none, the UI text is "Call your local emergency number". | R12 | `emergency.prop.test.ts` |
| P-CG-12 | Every check returns the same report for the same files (order independent), and every check fails on its failing fixtures and passes on its passing fixtures. | R13.1, R13.2 | `determinism.prop.test.ts`; fixture tests in `fixtures/` |

Reference model (tech steering): P-CG-2 and P-CG-6 are checked against a short list-based model written separately from the production code.

## 6. Failure handling

- Missing or invalid data file: the check exits 2 and prints which file. The gate treats 2 as failed.
- Hook cannot run (command missing): the hook prints a one-line failure; the merge gate still blocks. Hook failure is logged, not hidden.
- Source changes after verification: set `stale`; shipped rules citing it fail until re-verified, then the clinical lane may disable them (R2.3).

## 7. Evidence handling (kiro-evidence steering)

A real hook block is logged in `docs/kiro/devlog.md` with the hook-log line. Fixture tests and the demo rehearsal are logged as tests. A property counterexample is saved with the shrunk input, the fix commit, and the passing rerun.

## 8. Open points

1. Kiro hook events, and whether a pre-tool hook can block: spike CG-12 decides (R4.5).
2. `/tools/guardrails/` path: needs a conductor decision.
3. Bangla wordlist and Bangla unit words need Koushik's review.
4. The `vigil-skeleton` design is not yet written; the Citation type here must match it. If it differs, the skeleton's type wins and CG-01 changes.
