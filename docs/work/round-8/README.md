# Round 8 — Backlog Closure

Round 8 implements every item tracked in [`docs/backlog.md`](../../backlog.md).
It is **local-only**: all work uses repository-owned code, docs, CI, deterministic
tests, and sandbox/LocalStack evidence. No external dependencies are required.

## Boundary

| Round | Owns |
| --- | --- |
| Round 8 | Backlog closure: PII taxonomy (BL-01), VPC topology doc (BL-18), repo discipline templates and commitlint (BL-05–BL-07), discovery-phase event stubs and 90 % coverage gate (BL-03–BL-04), state machine diagrams (BL-02), eSocial event promotions (BL-08–BL-14). |
| Round 7 | Deferred external integrations — real certificates, real endpoints, restricted-production deployment, external pen test, real AWS evidence, npm publishing, and XSD schema decisions for S-1030/S-1040/S-1060. |

Backlog items BL-15, BL-16, and BL-17 (S-1030, S-1040, S-1060) remain blocked
on the XSD leiaute decision tracked in Round 7 E1
([`../round-7/prompts/E1-s1030-s1040-s1060-schema-decision.md`](../round-7/prompts/E1-s1030-s1040-s1060-schema-decision.md)).
Round 8 does not touch them.

## See Also

- [plan.md](plan.md) — full closure target and sequencing.
- [prompts/](prompts/) — Round 8 prompt sequence.
- [`../../backlog.md`](../../backlog.md) — source of all items.
- [`../round-7/plan.md`](../round-7/plan.md) — deferred external round (parallel track).
