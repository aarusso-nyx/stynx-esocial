# A2 — Infrastructure Topology Documentation

> **Wave A.** Docs owner. Parallel with A1, B1, B2, D1. Docs-only — no
> runtime changes.

## Read first

- [`../plan.md`](../plan.md) — closure target 2.
- `docs/backlog.md` — BL-18.
- `docs/architecture.md` — existing text-only topology.
- `docs/operations.md` — Deployment Templates section (already lists VPC subnets,
  security groups, RDS, Lambda, queues in prose).
- `infra/cdk/src/esocial-stack.ts` — CDK stack: actual networking source.
- `infra/cdk/src/alarms.ts`, `infra/cdk/src/dashboards.ts` — CloudWatch.
- `docker-compose.dev.yml` — local dev analogue.

## Goal

Create `docs/infrastructure.md` with a human-readable VPC topology, subnet
layout, security-group matrix, service communication table, and local-dev
alignment note. The CDK stack already generates correct networking; this
document makes it self-evident without reading CloudFormation output.

## Tasks

### A2.1 — Read CDK stack for topology facts

Read `infra/cdk/src/esocial-stack.ts` and extract:

- VPC CIDR and availability zones.
- Subnet layout: public vs private, AZ assignment, hosted resources per subnet.
- Security groups: one per service boundary (Lambda cluster, RDS, SQS VPC
  endpoint if any).
- NAT Gateway / Internet Gateway placement.
- KMS key assignments (DB, certificate secret, queue).
- Resource naming prefix and stage suffix convention.

### A2.2 — Create `docs/infrastructure.md`

Structure the document as follows:

```
# Infrastructure

## Overview            ← one-paragraph summary
## VPC Topology        ← Mermaid graph TD diagram
## Subnets             ← table: subnet name, AZ, CIDR, public/private, resources
## Security Groups     ← matrix: SG name → allowed ingress sources → allowed egress
## Resource Naming     ← table: resource type → name pattern → stage suffix
## AWS Services        ← table: service, resource type, encryption key, stage
## Local Dev Stack     ← how docker-compose.dev.yml maps to prod topology
## CDK Reference       ← pointer to infra/cdk/
```

**VPC Topology diagram** — use `graph TD` or `graph LR`:

```mermaid
graph TD
  subgraph VPC["VPC (10.x.x.x/16)"]
    subgraph pub["Public Subnet (NAT GW)"]
      NATGW[NAT Gateway]
      IGW[Internet Gateway]
    end
    subgraph priv_a["Private Subnet A (Lambda)"]
      SVC[submission / retorno / certificado\nhttp-gateway / lgpd / retention-sweeper]
    end
    subgraph priv_b["Private Subnet B (Data)"]
      RDS[(RDS PostgreSQL\nesocial schema)]
    end
  end
  SQS{{SQS FIFO Queues\nrequest · response · spool\naudit · retry · DLQ · replay}}
  SM{{Secrets Manager}}
  KMS{{KMS}}
  EB{{EventBridge}}
  SVC --> RDS
  SVC <--> SQS
  SVC --> SM
  SVC --> KMS
  SVC --> EB
  NATGW --> IGW
  SVC --> NATGW
```

Adjust the diagram to match actual CDK values once read from
`esocial-stack.ts`.

### A2.3 — Security group matrix

Build a table with rows = security groups, columns = ingress rule and
egress rule. At minimum:

| Security Group | Inbound | Outbound |
| --- | --- | --- |
| Lambda SG | No direct inbound (triggered by SQS) | HTTPS 443 to SQS/SM/KMS/EB endpoints; TCP 5432 to RDS SG |
| RDS SG | TCP 5432 from Lambda SG only | None |

Populate from CDK code — do not guess.

### A2.4 — Cross-reference from existing docs

- `docs/architecture.md`: add "For VPC topology, subnet layout, and security
  group details see [docs/infrastructure.md](infrastructure.md)."
- `docs/operations.md` Deployment Templates section: after the long resource
  list paragraph, add "See [docs/infrastructure.md](infrastructure.md) for a
  human-readable topology diagram and security-group matrix."

## Primary write scope

- `docs/infrastructure.md` (new)
- `docs/architecture.md` (add cross-reference)
- `docs/operations.md` (add cross-reference in Deployment Templates section)

## Do not touch

- CDK code — docs-only.
- Migrations, service code, tests.

## Exit criteria

- `docs/infrastructure.md` exists with Mermaid diagram, subnet table, SG matrix,
  resource naming table, and local dev mapping.
- Diagram reflects actual CDK stack resources (verified by reading the stack).
- Cross-references added to `docs/architecture.md` and `docs/operations.md`.
- `npm run docs:build` passes if it validates links.

## Verification

```text
ls docs/infrastructure.md
grep "infrastructure.md" docs/architecture.md
grep "infrastructure.md" docs/operations.md
grep "mermaid" docs/infrastructure.md
```

Report: diagram sections present, resource count verified against CDK, cross-refs
added, any CDK values that differ from the prose description in architecture.md.
