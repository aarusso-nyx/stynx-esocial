# A1 — PII Taxonomy Externalization

> **Wave A (foundation).** Quality owner. Parallel with A2, B1, B2, D1.
> Prerequisite for C1 — close A1 before starting C1.

## Read first

- [`../plan.md`](../plan.md) — closure target 1.
- `docs/backlog.md` — BL-01.
- `packages/domain/src/observability/redaction.ts` — current hardcoded patterns.
- `docs/compliance/pii-catalog.md` — current text-only catalog.
- `tests/observability/redaction-e2e.test.mjs` — existing redaction tests
  (must still pass unchanged after this batch).

## Goal

Extract PII redaction rules embedded in `redaction.ts` into a canonical JSON
taxonomy file. Both the runtime redactor and the PII catalog consume this single
file, so they can never drift. Adding a future PII field means editing one JSON
file; catalog and runtime update together.

## Tasks

### A1.1 — Define the taxonomy entry type

Create `packages/domain/src/observability/pii-taxonomy.ts` (type declarations
only, no runtime logic):

```ts
export type PiiSensitivity = 'high' | 'medium' | 'low';

export type PiiTaxonomyEntry = Readonly<{
  id: string;               // unique key, e.g. "cpf"
  description: string;      // human-readable, matches catalog column
  sensitivity: PiiSensitivity;
  fieldPatterns: readonly string[];  // log-key name regexes matched by redactor
  valuePattern?: string;    // optional: regex matched against the value itself
  maskTemplate: string;     // e.g. "###.###.###-XX" or "[REDACTED_SALARY]"
}>;

export type PiiTaxonomy = readonly PiiTaxonomyEntry[];
```

### A1.2 — Extract patterns into JSON

Create `packages/domain/src/observability/pii-taxonomy.json` with an entry for
every current rule in `redaction.ts`. The minimum set (read the source):

- `cpf` — field-name and value-content patterns; mask: `"###.###.###-XX"`.
- `cnpj` — field-name and value-content patterns; mask: `"##.***.***/****-XX"`.
- `salary` — salary/remuneration field-name patterns; mask: `"[REDACTED_SALARY]"`.
- `xml_payload` — XML payload field-name patterns; mask: `"[REDACTED_XML_PAYLOAD]"`.
- `certificate_material` — cert/key field-name patterns; mask: `"[REDACTED_CERTIFICATE_MATERIAL]"`.
- `certificate_fingerprint` — fingerprint field-name patterns; mask: keep last 8
  chars (`"********XXXXXXXX"` — replace leading chars with `*`).

Each entry's `fieldPatterns` must cover every pattern currently checked in
`redaction.ts`. No existing behavior may change.

### A1.3 — Refactor `redaction.ts`

Rewrite `redaction.ts` to import `pii-taxonomy.json` and derive all masks from
it. Rules:

- Same exported function signatures — public API does not change.
- Field matching and mask application must produce identical output for every
  existing test case in `redaction-e2e.test.mjs`.
- JSON is imported once at module load; no runtime fetches.

### A1.4 — Link the catalog

Update `docs/compliance/pii-catalog.md`:

- Add a header note explaining the relationship: "The canonical machine-readable
  definition lives in `packages/domain/src/observability/pii-taxonomy.json`.
  Every class listed here must have a corresponding entry with a matching `id`."
- Add a `taxonomy-id` column to the PII table.

### A1.5 — Taxonomy-sync test

Create `tests/observability/taxonomy-sync.test.mjs`. The test:

1. Reads and parses `packages/domain/src/observability/pii-taxonomy.json`.
2. Reads `docs/compliance/pii-catalog.md` and extracts `taxonomy-id` values from
   the table (parse the markdown column or maintain a companion JSON index if
   easier — pick whichever keeps the catalog as the authoring surface).
3. Asserts: every catalog taxonomy-id has a matching entry in the JSON.
4. Asserts: every JSON entry id appears in the catalog.
5. Asserts: every JSON entry has at least one non-empty `fieldPatterns` string.

This test fails CI if a PII field is added to either side without updating the
other.

## Primary write scope

- `packages/domain/src/observability/pii-taxonomy.json` (new)
- `packages/domain/src/observability/pii-taxonomy.ts` (new — types only)
- `packages/domain/src/observability/redaction.ts` (refactor — no API change)
- `docs/compliance/pii-catalog.md` (add taxonomy-id column + header note)
- `tests/observability/taxonomy-sync.test.mjs` (new)

## Do not touch

- Exported API surface of `redaction.ts`.
- `redaction-e2e.test.mjs` — must pass without modification.
- `docs/compliance/lgpd-dpia.md` — references catalog; no change needed.
- Any other package or service.

## Exit criteria

- `pii-taxonomy.json` contains all current redaction rules with correct
  `fieldPatterns` and `maskTemplate`.
- `redaction.ts` derives all masks from JSON; no hardcoded patterns remain.
- `redaction-e2e.test.mjs` passes byte-for-byte unchanged.
- `taxonomy-sync.test.mjs` passes; would fail if catalog and taxonomy drifted.
- `docs/compliance/pii-catalog.md` references the taxonomy file with
  `taxonomy-id` column populated.
- `npm test` passes.

## Verification

```text
npm test
node --test tests/observability/taxonomy-sync.test.mjs
node --test tests/observability/redaction-e2e.test.mjs
grep "taxonomy-id" docs/compliance/pii-catalog.md
```

Report: entries extracted (count), test pass/fail, catalog cross-ref added,
any behavior diff vs baseline (expected: none).
