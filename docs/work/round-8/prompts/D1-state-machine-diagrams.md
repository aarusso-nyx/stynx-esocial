# D1 — Retry/DLQ/Replay State Machine Diagrams

> **Wave D (docs).** Docs owner. Parallel with A1, A2, B1, B2. Docs-only —
> no runtime changes.

## Read first

- [`../plan.md`](../plan.md) — closure target 6.
- `docs/backlog.md` — BL-02.
- `docs/operations.md` — Retry, DLQ, And Replay section (has the backoff formula
  and budget table; diagrams go here).
- `packages/domain/src/operations/retry.ts` — state-transition source of truth.
- `packages/domain/src/operations/replay.ts` — replay state transitions.

## Goal

Add two Mermaid `stateDiagram-v2` diagrams to `docs/operations.md` that
accurately reflect the existing code in `retry.ts` and `replay.ts`. These are
documentation of running code, not design artefacts.

## Tasks

### D1.1 — Read `retry.ts` and `replay.ts` for state transitions

Map the actual code paths to states before writing any Mermaid markup.

From `retry.ts` the submission event lifecycle is:
- DTO arrives → ingress validation → idempotency check → build XML → XSD
  validate → sign → SOAP submit
- From submit: `accepted` (terminal) | retry-scheduled (if retryable + budget)
  | dlq (if terminal or budget exhausted)
- From retry-scheduled: re-enter SOAP submit after delay
- From dlq: operator can trigger `replay_requested` | else `dlq_permanent`
- From replay_requested: new envelope enters submit

From `replay.ts` the DLQ/replay workflow is:
- `dlq_open` → operator calls `listDlqMessages()` → `replay_eligible_check`
- If `replay_hint.eligible === true` → `replay_requested`
- If idempotency clash without `?force=true` → `replay_rejected` (terminal)
- If `?force=true` → override → `replay_requested`
- `replay_requested` → publish new envelope to request queue → re-enter submit
- Operator marks ineligible → `dlq_permanent` (terminal)

### D1.2 — Submission event lifecycle diagram

Insert immediately after the `## Retry, DLQ, And Replay` heading in
`docs/operations.md`, before the retry budget table.

Use `stateDiagram-v2`:

```mermaid
stateDiagram-v2
  [*] --> ingress : DTO received
  ingress --> idempotency_check
  idempotency_check --> build : key unseen
  idempotency_check --> accepted : duplicate (idempotent return)
  build --> xsd_validate
  xsd_validate --> sign
  sign --> submit
  submit --> accepted : gov.br accepts
  submit --> retry_scheduled : retryable failure + budget remaining
  submit --> dlq : terminal failure or budget exhausted
  retry_scheduled --> submit : delay elapsed
  dlq --> replay_requested : operator replays
  dlq --> dlq_permanent : operator marks ineligible
  replay_requested --> submit : new envelope published
  accepted --> [*]
  dlq_permanent --> [*]

  note right of retry_scheduled
    Delay: exponential backoff\n±20 % deterministic jitter\n(see Backoff Formula)
  end note
  note right of dlq
    Payload: buildTerminalDlqPayload()\nSee DLQ Triage API
  end note
```

Add a source note below: `Source of truth: packages/domain/src/operations/retry.ts`

### D1.3 — DLQ/replay workflow diagram

Insert immediately before the `Replay API:` code block in `docs/operations.md`.

```mermaid
stateDiagram-v2
  [*] --> dlq_open : budget exhausted or terminal failure
  dlq_open --> eligibility_check : operator calls listDlqMessages()
  eligibility_check --> replay_requested : replay_hint.eligible = true
  eligibility_check --> dlq_permanent : operator marks ineligible
  replay_requested --> idempotency_guard : buildReplayRequestFromDlq()
  idempotency_guard --> submit_queue : no clash OR force=true
  idempotency_guard --> replay_rejected : idempotency clash, no force
  submit_queue --> [*] : new envelope in request queue
  replay_rejected --> [*]
  dlq_permanent --> [*]

  note right of replay_requested
    operator: replayedBy + replayReason required\naudit event appended
  end note
  note right of idempotency_guard
    POST /dlq/:id/replay\nIAM SigV4 auth required
  end note
```

Add a source note below: `Source of truth: packages/domain/src/operations/replay.ts`

### D1.4 — Validate syntax

Mermaid `stateDiagram-v2` is rendered natively by GitHub. Manually verify that
the Mermaid syntax is correct by checking against the
[Mermaid stateDiagram docs](https://mermaid.js.org/syntax/stateDiagram.html)
or using the Mermaid Live Editor. Correct any syntax errors before committing.

Do not use features not supported by the GitHub-embedded Mermaid version
(avoid advanced transition labels with colons in complex ways — keep labels simple).

## Primary write scope

- `docs/operations.md` (two diagram insertions, two source notes)

## Do not touch

- `retry.ts`, `replay.ts` — docs-only batch.
- Any other doc or source file.

## Exit criteria

- Two `stateDiagram-v2` blocks in `docs/operations.md`.
- Submission lifecycle diagram placed before the retry budget table.
- DLQ/replay workflow diagram placed before the Replay API code block.
- Diagrams accurately match code transitions in `retry.ts` and `replay.ts`.
- Source notes present under each diagram.
- `npm test` passes (no runtime changes).

## Verification

```text
grep -c "stateDiagram-v2" docs/operations.md   # expect 2
grep "Source of truth" docs/operations.md      # expect 2 lines
npm test
```

Report: diagram state count (submission lifecycle, DLQ/replay), confirmed
match to code transitions, Mermaid syntax validation result.
