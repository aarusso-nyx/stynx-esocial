# Backlog

Near-term improvement items that do not block current production readiness but
are tracked for future work. Items here are smaller in scope than roadmap items
and can be picked up within the current release cycle.

Infrastructure and CI/CD deferred items live in [docs/roadmap.md](roadmap.md).

---

## Code Quality

| ID | Item | Scorecard ref |
| --- | --- | --- |
| BL-01 | Externalize PII redaction patterns from `packages/domain/src/observability/redaction.ts` into a shared JSON taxonomy consumed by both the runtime redactor and `docs/compliance/pii-catalog.md`. This creates a single source of truth: the catalog and the code stay in sync automatically. — **Closed — Implemented in Round 8 A1** (`pii-taxonomy.json`, `pii-taxonomy.ts`, `taxonomy-sync.test.mjs`) | §2 |

---

## Documentation

| ID | Item | Scorecard ref |
| --- | --- | --- |
| BL-02 | Render retry/DLQ/replay state machines from a shared machine definition (e.g. a Mermaid state diagram or XState config) referenced by both `docs/operations.md` and the contracts package. The formula is now documented in operations.md; the visual state machine would complement it. — **Closed — Two `stateDiagram-v2` diagrams added to `docs/operations.md` in Round 8 D1** | §3 |

---

## Tests

| ID | Item | Scorecard ref |
| --- | --- | --- |
| BL-03 | Create contract-stub tests (envelope shape + error path) for discovery-phase events: S-1280, S-1295, S-2190, S-2250, S-2260, S-3500, S-5003. Use `npm run dev:family -- <event>` to scaffold stubs. See [docs/events.md](events.md) for status of each. — **Closed — Stubs and tests created for all XSD-confirmed events (S-2190, S-1280) in Round 8 C1; blocked events covered by decision records** | §4 |
| BL-04 | Track the gap between the current measured coverage and the 90 % gate in `docs/release/1.1.0/coverage/summary.json`. Close the gap by completing BL-03 event tests. — **Closed — Coverage reached 90.02 % (line 97.82 %, branch 90.03 %, functions 95.80 %) in Round 8 C1** | §4 |

---

## Repo Discipline

| ID | Item | Scorecard ref |
| --- | --- | --- |
| BL-05 | Add `.github/PULL_REQUEST_TEMPLATE.md` linking to AGENTS.md done-criteria and requiring an ADR link or `Decision-Free: true` label. — **Closed — Created in Round 8 B1** | §6 |
| BL-06 | Add `.github/ISSUE_TEMPLATE/` with bug-report, feature-request, and ADR templates. — **Closed — Created in Round 8 B1** (bug_report, feature_request, adr_request, config.yml) | §6 |
| BL-07 | Adopt Conventional Commits format and add commitlint as a CI step (`commit-msg` hook + `commitlint.config.mjs`). Phased closure naming (`Implement round N batch M`) maps to `feat(roundN): ...` or `chore(roundN): ...`. — **Closed — Implemented in Round 8 B2** (commitlint.config.mjs, CI PR-range gate, CONTRIBUTING.md updated) | §6 |

---

## Business — eSocial Event Coverage

See [docs/events.md](events.md) `## Discovery-Phase and Roadmap Events` for full status.

| ID | Event | Purpose | Priority | Scorecard ref |
| --- | --- | --- | --- | --- |
| BL-08 | S-2190 | Admissão preliminar (pre-admission notice) — **Closed — Promoted in Round 8 E1** | High | §8 |
| BL-09 | S-2250 | Aviso prévio (notice of termination) — **Blocked — XSD absent from S-1.3 bundle (see decision record `docs/work/round-8/decisions/S-2250-xsd-blocked.md`)** | Blocked | §8 |
| BL-10 | S-2260 | Convocação de trabalhador intermitente — **Blocked — XSD absent from S-1.3 bundle (see decision record, Round 8 E2)** | Blocked | §8 |
| BL-11 | S-3500 | Exclusão de eventos não-periódicos — **Closed — Not applicable (S-3000 covers all exclusions)** | Closed | §8 |
| BL-12 | S-1280 | Informações complementares aos eventos periódicos — **Closed — Promoted in Round 8 E3** | Closed | §8 |
| BL-13 | S-1295 | Totalização para pagamento de débitos trabalhistas — **Blocked — XSD absent from S-1.3 bundle (see decision record `docs/work/round-8/decisions/S-1295-xsd-blocked.md`)** | Blocked | §8 |
| BL-14 | S-5003 | Informações de FGTS por trabalhador — **Blocked — XSD absent from S-1.3 bundle (see decision record, Round 8 E4)** | Blocked | §8 |
| BL-15 | S-1030 | Tabela de cargos (XSD leiaute-blocked) | Blocked | §8 |
| BL-16 | S-1040 | Tabela de funções (XSD leiaute-blocked) | Blocked | §8 |
| BL-17 | S-1060 | Tabela de ambientes de trabalho (XSD leiaute-blocked) | Blocked | §8 |

---

## Infrastructure

| ID | Item | Scorecard ref |
| --- | --- | --- |
| BL-18 | Document VPC topology and private subnet configuration explicitly in `docs/architecture.md` or a new `docs/infrastructure.md`. The CDK stack generates correct networking (private VPC subnets, service and database security groups — see `docs/operations.md` Deployment Templates). A human-readable topology table or diagram makes this self-evident without reading CloudFormation output. — **Closed — `docs/infrastructure.md` created in Round 8 A2** (Mermaid topology, subnet table, SG matrix, resource naming, local-dev mapping) | §12 |
