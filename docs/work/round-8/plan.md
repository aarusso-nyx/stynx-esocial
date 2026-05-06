# Round 8 — Backlog Closure

## Objective

Close every item in [`docs/backlog.md`](../../backlog.md) that is locally
executable. Three XSD-blocked items (BL-15/BL-16/BL-17 — S-1030, S-1040,
S-1060) remain in Round 7 and are not promoted here.

## Target Release

`docs/release/1.3.0/` — evidence committed alongside each batch. Contract
version bump from `1.1.0-rc.0` to `1.2.0-rc.0` for new promoted events; patch
bump if only additive non-breaking DTO stubs are added.

## Closure Target

Round 8 is closed when:

1. PII redaction taxonomy extracted to `pii-taxonomy.json`; runtime redactor
   and PII catalog share the same file; taxonomy-sync test passes.
2. VPC topology documented in `docs/infrastructure.md` with a Mermaid network
   diagram, subnet table, and security-group matrix.
3. `.github/PULL_REQUEST_TEMPLATE.md` and `.github/ISSUE_TEMPLATE/` merged and
   linked from `CONTRIBUTING.md`.
4. `commitlint.config.mjs` wired in CI; validates PR-range commits only (no
   history rewrite).
5. Contract-stub tests (envelope + error path) present for all confirmed
   discovery-phase events; `npm run coverage` passes at 90 %.
6. Two Mermaid `stateDiagram-v2` blocks in `docs/operations.md` — submission
   lifecycle and DLQ/replay workflow.
7. S-2190 and S-2250 promoted: DTO, builder, XSD-confirmed, golden fixture,
   contract tests, `docs/events.md` updated.
8. S-2260 promoted if XSD binding present in bundle; else blocker record written.
9. S-3500 resolved: promoted if binding present; else closed as not-applicable
   (S-3000 covers all exclusions in S-1.3 layout).
10. S-1280 and S-1295 resolved: promoted if XSD bindings present; else blocked
    with layout-research decision records.
11. S-5003 return parser extended; totalizer tests pass; golden fixture committed.
12. All new PII fields from E1–E4 DTOs registered in `docs/compliance/pii-catalog.md`
    and `pii-taxonomy.json`; taxonomy-sync test passes.
13. `docs/backlog.md` items BL-01 through BL-14, BL-18 marked closed or
    blocked-with-decision. BL-15/BL-16/BL-17 remain tracked in Round 7.

## Batches

| Batch | Prompt | Backlog items | Parallel start |
| --- | --- | --- | --- |
| A1 | [`prompts/A1-pii-taxonomy.md`](prompts/A1-pii-taxonomy.md) | BL-01 | Yes — with all wave A/B/D |
| A2 | [`prompts/A2-infrastructure-topology.md`](prompts/A2-infrastructure-topology.md) | BL-18 | Yes — with all wave A/B/D |
| B1 | [`prompts/B1-pr-issue-templates.md`](prompts/B1-pr-issue-templates.md) | BL-05, BL-06 | Yes — with all wave A/B/D |
| B2 | [`prompts/B2-conventional-commits.md`](prompts/B2-conventional-commits.md) | BL-07 | Yes — with all wave A/B/D |
| D1 | [`prompts/D1-state-machine-diagrams.md`](prompts/D1-state-machine-diagrams.md) | BL-02 | Yes — with all wave A/B/D |
| C1 | [`prompts/C1-discovery-event-stubs-coverage.md`](prompts/C1-discovery-event-stubs-coverage.md) | BL-03, BL-04 | After A1 closes |
| E1 | [`prompts/E1-s2190-s2250.md`](prompts/E1-s2190-s2250.md) | BL-08, BL-09 | After C1 closes |
| E2 | [`prompts/E2-s2260-s3500.md`](prompts/E2-s2260-s3500.md) | BL-10, BL-11 | After E1 closes; parallel with E3, E4 |
| E3 | [`prompts/E3-s1280-s1295.md`](prompts/E3-s1280-s1295.md) | BL-12, BL-13 | After E1 closes; parallel with E2, E4 |
| E4 | [`prompts/E4-s5003.md`](prompts/E4-s5003.md) | BL-14 | After E1 closes; parallel with E2, E3 |

## Sequencing

```
A1 ──┐
A2 ──┤
B1 ──┤──(close)──> C1 ──(close)──> E1 ──(close)──> E2 ──┐
B2 ──┤                                              E3 ──┤──> Round 8 closed
D1 ──┘                                              E4 ──┘
```

1. **A1, A2, B1, B2, D1** start in parallel — no interdependencies.
2. **C1** starts after A1 closes (taxonomy JSON in place so PII fields in new
   DTO stubs can be registered immediately).
3. **E1** starts after C1 closes (contract stubs establish the DTO surface before
   full builder implementation; XSD pre-check in C1 confirms which events to promote).
4. **E2, E3, E4** start after E1 closes and run in parallel with each other.

## Risks

| Risk | Mitigation |
| --- | --- |
| S-2260, S-3500, S-1280, or S-1295 XSD bindings absent from bundle. | Record a blocker analogous to S-1060; no fabricated XSD bindings. Batch writes a decision record and closes BL item as blocked. |
| Coverage gap exceeds 10 % after C1 stubs. | Identify uncovered branches per file in the coverage report; write targeted tests before E1 starts. |
| commitlint rejects historical commit format in CI. | Configure to validate PR-range commits only (`--from base.sha --to head.sha`); do not rewrite history. |
| New DTO PII fields missed in taxonomy. | A1 taxonomy-sync test is a CI gate; E1–E4 exit criteria require it to pass. |
| S-3500 is a layout-research dead end consuming effort. | E2 prompt requires XSD pre-check before any DTO or builder work; if absent, decision record is the only output. |

## Hand-Off

Round 8 produces:

- Updated `docs/backlog.md` with every item closed or blocked-with-decision.
- Evidence under `docs/release/1.3.0/`.
- `@esocial/contracts` version bumped per semver from `1.1.0-rc.0`.
- Updated `docs/events.md` with promoted event status for each E-wave batch.
- Governance files active in CI: PR template, issue templates, commitlint.
- New `docs/infrastructure.md` and PII taxonomy JSON as shared foundation.
