# C1 — Discovery-Phase Event Stubs and 90 % Coverage Closure

> **Wave C.** Quality owner. Starts after **A1 closes** (taxonomy JSON must
> exist for PII field registration). Prerequisite for E1.

## Read first

- [`../plan.md`](../plan.md) — closure targets 5, 12.
- `docs/backlog.md` — BL-03, BL-04.
- `docs/events.md` — Discovery-Phase and Roadmap Events section.
- `packages/contracts/src/envelope.ts` — active `EVENT_CLASSES` enumeration.
- `tests/contract/envelopes.test.mjs` — asserts the active class list.
- `scripts/coverage-check.mjs` — 90 % threshold (line + function).
- `packages/domain/src/observability/pii-taxonomy.json` — (A1 output) must be
  updated for any PII fields in new stubs.
- `docs/compliance/pii-catalog.md` — must be updated in parallel.
- `tests/observability/taxonomy-sync.test.mjs` — (A1 output) must pass.

## Goal

Create minimal contract-level DTO stubs and error-path tests for the seven
discovery-phase events so they appear in the active enumeration and the 90 %
coverage gate can measure them. Full XML builder implementations follow in
E1–E4. C1 owns contract shape and error-path only — not XML output.

## Tasks

### C1.1 — XSD pre-check for four events (REQUIRED FIRST)

Before scaffolding or adding any event to the active enumeration, confirm the
XSD binding exists in the local bundle:

```bash
ls packages/domain/src/xml/xsd/bundle/ | grep -iE "evtConvocacao|evtExclNaoPer"     # S-2260
ls packages/domain/src/xml/xsd/bundle/ | grep -iE "evtCompl|evtInfoComplPer"        # S-1280
ls packages/domain/src/xml/xsd/bundle/ | grep -iE "evtTotApurSemEvt|evtTotApurMen"  # S-1295
ls packages/domain/src/xml/xsd/bundle/ | grep -iE "5003|InfoFGTS|retConsultFgts"    # S-5003
```

S-2190 (`evtAdmPrelim`) and S-2250 (`evtAvPrv`) are confirmed in S-1.3 —
include them without pre-check.

S-3500 is NOT a standard event code in S-1.3 — S-3000 covers all exclusions.
Immediately write `docs/work/round-8/decisions/S-3500-not-in-layout.md`:
record that S-3500 was traced to a discovery-phase reference artefact, that the
S-1.3 XSD bundle contains no S-3500 binding, and that S-3000 already handles all
event exclusions. Mark BL-11 as "Closed — Not applicable."

For S-2260, S-1280, S-1295, S-5003: if the XSD binding is absent, write
`docs/work/round-8/decisions/<event>-xsd-blocked.md` following the S-1060
pattern and do NOT add the event to the active enumeration. The event remains
in the discovery section of `docs/events.md`.

### C1.2 — Scaffold each confirmed event

For each event that passed the XSD pre-check (plus S-2190 and S-2250):

```bash
npm run dev:family -- <event>
```

Review the generated output:
- DTO type placeholder in `packages/contracts/src/dtos/`.
- Builder stub in `packages/domain/src/builders/<event>/builder.ts` (or
  `packages/domain/src/returns/` for S-5003 if it is a return event).
- Golden fixture stub in `docs/templates/golden/builders/`.

### C1.3 — Add confirmed events to the active enumeration

For each confirmed event, add the event class to the active `EVENT_CLASSES`
constant in `packages/contracts/src/envelope.ts`.

Update `tests/contract/envelopes.test.mjs` to include the new classes.

Stubs should throw `new Error('Not implemented — promotion pending E1/E4')` so
the builder surface is present but clearly unfinished.

### C1.4 — Contract stub tests

For each confirmed event, create `tests/contract/<event>-stub.test.mjs` with:

1. **Shape test**: construct a minimal valid DTO; assert the required fields are
   present and the `eventClass` matches.
2. **Envelope test**: wrap the DTO in a `QueueAdapterRequestEnvelope`; assert
   `event_class` equals the expected constant.
3. **Error path test**: omit a required field; assert a `DtoValidationError` is
   thrown (or that TypeScript would reject the shape — use a type-test if the
   validation is compile-time only).

Do NOT test XML output — that is E1–E4 scope.

### C1.5 — PII field registration

For each new DTO that carries PII (CPF at minimum for S-2190, S-2250, S-2260):

- Add the field and its `taxonomy-id` to `docs/compliance/pii-catalog.md`.
- Add or confirm the field-name pattern in `packages/domain/src/observability/pii-taxonomy.json`.
- Run `node --test tests/observability/taxonomy-sync.test.mjs` to confirm
  no drift.

### C1.6 — Coverage closure

Run `npm run coverage` and read the gap report:

```bash
npm run coverage
cat docs/release/1.1.0/coverage/summary.json
```

If coverage is below 90 %:

1. Read the per-file breakdown in the node --test coverage output.
2. Identify the highest-impact uncovered branches (avoid trivial line-coverage
   padding).
3. Write targeted tests for genuine untested logic (edge cases in builders,
   error paths in handlers, boundary conditions in retry logic).
4. Re-run until the gate passes.

Do not pad coverage with tests that add no semantic value.

## Primary write scope

- `packages/contracts/src/dtos/<event>.ts` (stub DTO, per confirmed event)
- `packages/contracts/src/envelope.ts` (add to active enumeration)
- `packages/domain/src/builders/<event>/builder.ts` (stub — throws not-implemented)
- `packages/domain/src/observability/pii-taxonomy.json` (PII fields from new DTOs)
- `docs/compliance/pii-catalog.md` (PII fields from new DTOs)
- `tests/contract/<event>-stub.test.mjs` (new per confirmed event)
- `tests/contract/envelopes.test.mjs` (update active class list)
- `docs/work/round-8/decisions/` (blocker or not-applicable records for absent XSDs)
- `docs/backlog.md` (update BL-11 status to Closed — Not applicable)

## Do not touch

- XML builders beyond the `NotImplementedError` stub (E1–E4 scope).
- XSD bundle — no new XSDs added here.
- Golden XML fixtures beyond the scaffold stub.
- Any promoted builder (S-1000 through S-5013 existing set).

## Exit criteria

- XSD pre-check complete for S-2260, S-1280, S-1295, S-5003.
- S-3500 decision record written; BL-11 marked Closed — Not applicable.
- Confirmed events present in `EVENT_CLASSES` enumeration with stub builders.
- Stub tests pass for each confirmed event (shape + envelope + error path).
- `npm run coverage` passes at 90 %.
- PII fields registered in catalog and taxonomy; taxonomy-sync test passes.
- `npm test` passes.

## Verification

```text
npm test
npm run coverage
node --test tests/contract/envelopes.test.mjs
node --test tests/observability/taxonomy-sync.test.mjs
ls docs/work/round-8/decisions/
```

Report: events scaffolded (count), XSD pre-check results per event
(confirmed / blocked / not-applicable), coverage % before and after C1,
PII fields registered.
