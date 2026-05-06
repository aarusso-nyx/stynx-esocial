# Infrastructure

This document describes the AWS infrastructure produced by the eSocial CDK stack.
All values are sourced directly from `infra/cdk/src/esocial-stack.ts`,
`infra/cdk/config/*.json`, and the committed CloudFormation review templates under
`infra/cdk/cdk.out/`.

## Overview

Each deployment stage (`qualification`, `restricted-production`, `production`) owns
an independent, isolated VPC with two private subnets, two KMS-encrypted security
groups, an RDS PostgreSQL instance, seven SQS FIFO queues, an EventBridge custom
bus, and four Lambda functions. There are no public subnets, no NAT Gateway, and no
Internet Gateway in the current templates. Lambda functions reach AWS managed
services (SQS, Secrets Manager, KMS, EventBridge) via VPC endpoints implied by the
`EsocialLambdaSecurityGroup` egress rule; the RDS instance is reachable only from
the Lambda security group on TCP 5432.

## VPC Topology

```mermaid
graph TD
  subgraph VPC["VPC (stage-specific CIDR — see Subnets table)"]
    subgraph priv_a["Private Subnet A (AZ index 0)"]
      LAMBDA_A["Lambda functions\nsubmission · retorno\ncertificado · http-gateway"]
    end
    subgraph priv_b["Private Subnet B (AZ index 1)"]
      LAMBDA_B["Lambda functions\n(same four, multi-AZ)"]
      RDS[(RDS PostgreSQL 16\ndatabase: esocial\ndb.t4g.micro / encrypted)]
    end
  end
  SQS{{SQS FIFO Queues\n7 queues / stage}}
  SM{{Secrets Manager\ndatabase + certificate}}
  KMS{{KMS\n3 keys / stage}}
  EB{{EventBridge\nesocial-stage-events bus}}
  CW{{CloudWatch\nalarms + dashboard}}
  LAMBDA_A -->|TCP 5432| RDS
  LAMBDA_B -->|TCP 5432| RDS
  LAMBDA_A <-->|send/receive/delete| SQS
  LAMBDA_B <-->|send/receive/delete| SQS
  LAMBDA_A -->|GetSecretValue| SM
  LAMBDA_B -->|GetSecretValue| SM
  LAMBDA_A -->|Decrypt / GenerateDataKey| KMS
  LAMBDA_B -->|Decrypt / GenerateDataKey| KMS
  LAMBDA_A -->|PutEvents| EB
  LAMBDA_B -->|PutEvents| EB
  EB -->|SendMessage via AuditRule| SQS
  LAMBDA_A -.->|EMF metrics| CW
  LAMBDA_B -.->|EMF metrics| CW
```

Both subnets have `MapPublicIpOnLaunch: false`. There is no Internet Gateway or NAT
Gateway resource in the generated templates. Outbound AWS API calls rely on VPC
interface endpoints configured outside this stack (standard AWS account setup).

## Subnets

| Logical name | AZ index | Stage | CIDR | Type | Hosted resources |
| --- | --- | --- | --- | --- | --- |
| `esocial-qualification-private-a` | 0 | `qualification` | `10.42.1.0/24` | Private | Lambda functions |
| `esocial-qualification-private-b` | 1 | `qualification` | `10.42.2.0/24` | Private | Lambda functions, RDS |
| `esocial-restricted-production-private-a` | 0 | `restricted-production` | `10.43.1.0/24` | Private | Lambda functions |
| `esocial-restricted-production-private-b` | 1 | `restricted-production` | `10.43.2.0/24` | Private | Lambda functions, RDS |
| `esocial-production-private-a` | 0 | `production` | `10.44.1.0/24` | Private | Lambda functions |
| `esocial-production-private-b` | 1 | `production` | `10.44.2.0/24` | Private | Lambda functions, RDS |

VPC CIDRs by stage:

| Stage | VPC CIDR |
| --- | --- |
| `qualification` | `10.42.0.0/16` |
| `restricted-production` | `10.43.0.0/16` |
| `production` | `10.44.0.0/16` |

Both subnets in each stage belong to the RDS `DBSubnetGroup` so RDS is multi-AZ
eligible. Lambda VpcConfig references both subnets for each function.

## Security Groups

### EsocialLambdaSecurityGroup

**Purpose:** attached to all four Lambda functions in the stage VPC.

| Direction | Protocol | Port | Destination / Source | Description |
| --- | --- | --- | --- | --- |
| Egress | all (`-1`) | all | `0.0.0.0/0` | Outbound only; no SGP database ingress is allowed. |
| Ingress | — | — | none | No inbound rules. |

### EsocialDatabaseSecurityGroup

**Purpose:** attached to the RDS instance; restricts PostgreSQL access to service
Lambdas only.

| Direction | Protocol | Port | Destination / Source | Description |
| --- | --- | --- | --- | --- |
| Ingress | TCP | 5432 | `EsocialLambdaSecurityGroup` (source SG) | PostgreSQL from eSocial service compute only. |
| Egress | — | — | none | No explicit outbound rules (RDS default). |

The ingress rule uses `SourceSecurityGroupId` (not a CIDR) so RDS is reachable only
from resources that are members of `EsocialLambdaSecurityGroup`. No SGP security
group is permitted. The CDK boundary constant `ESOCIAL_AWS_BOUNDARY.databaseAccess`
documents this as `lambda-private-subnets-only`.

## Resource Naming

All resource names follow a deterministic pattern using the stage as a suffix. The
`lambdaName()` and `queueName()` helpers in `esocial-stack.ts` are the canonical
source.

| Resource type | Name pattern | Stage suffix values |
| --- | --- | --- |
| VPC | `esocial-<stage>` | `qualification`, `restricted-production`, `production` |
| Private subnet A | `esocial-<stage>-private-a` | (same) |
| Private subnet B | `esocial-<stage>-private-b` | (same) |
| RDS instance | `esocial-<stage>` | (same) |
| Lambda function | `esocial-<stage>-<service>` | service: `submission`, `retorno`, `certificado`, `http-gateway` |
| IAM role | `esocial-<stage>-<service>-role` | (same) |
| IAM policy | `esocial-<stage>-<service>-runtime` | (same) |
| SQS queue | `sgp.esocial.<topic>.<stage>.fifo` | topic: see AWS Services table |
| EventBridge bus | `esocial-<stage>-events` | (same) |
| KMS key (DB) | description: `esocial <stage> database encryption key` | (same) |
| KMS key (cert) | description: `esocial <stage> certificate secret encryption key` | (same) |
| KMS key (queue) | description: `esocial <stage> queue encryption key` | (same) |
| Secrets Manager (DB) | `esocial/<stage>/database` | (same) |
| Secrets Manager (cert) | `esocial/<stage>/certificate/<placeholder>` | (same) |
| CloudWatch log group (Lambda) | `/aws/lambda/esocial-<stage>-<service>` | (same) |
| CloudWatch log group (migration) | `/aws/codebuild/esocial-<stage>-migrations` | (same) |
| CloudWatch alarm | `esocial-<stage>-<metric>` | metric: `esocial.dlq`, `esocial.retry`, `esocial.timeout` |
| CloudWatch dashboard | `esocial-<stage>` | (same) |
| CodeBuild project | `esocial-<stage>-migrations` | (same) |

## AWS Services

| Service | Resource type | Encryption key | Per stage | Log retention |
| --- | --- | --- | --- | --- |
| Lambda | `submission` function (512 MB, 60 s timeout) | — | Yes | `retentionDays` from config |
| Lambda | `retorno` function (512 MB, 60 s timeout) | — | Yes | `retentionDays` from config |
| Lambda | `certificado` function (256 MB, 30 s timeout) | — | Yes | `retentionDays` from config |
| Lambda | `http-gateway` function (256 MB, 30 s timeout) | — | Yes | `retentionDays` from config |
| RDS PostgreSQL 16 | `db.t4g.micro`, 20 GB, database name `esocial` | `EsocialDatabaseKmsKey` | Yes | Backup 7 days |
| SQS FIFO | `sgp.esocial.submit.request.<stage>.fifo` | `EsocialQueueKmsKey` | Yes | — |
| SQS FIFO | `sgp.esocial.submit.response.<stage>.fifo` | `EsocialQueueKmsKey` | Yes | — |
| SQS FIFO | `sgp.esocial.spool.update.<stage>.fifo` | `EsocialQueueKmsKey` | Yes | — |
| SQS FIFO | `sgp.esocial.retry.<stage>.fifo` | `EsocialQueueKmsKey` | Yes | — |
| SQS FIFO | `sgp.esocial.replay.<stage>.fifo` | `EsocialQueueKmsKey` | Yes | — |
| SQS FIFO | `sgp.esocial.submit.dlq.<stage>.fifo` (DLQ) | `EsocialQueueKmsKey` | Yes | — |
| SQS FIFO | `sgp.esocial.return.dlq.<stage>.fifo` (DLQ) | `EsocialQueueKmsKey` | Yes | — |
| EventBridge | `esocial-<stage>-events` custom bus | — | Yes | — |
| Secrets Manager | `esocial/<stage>/database` | `EsocialDatabaseKmsKey` | Yes | — |
| Secrets Manager | `esocial/<stage>/certificate/…` | `EsocialCertificateKmsKey` | Yes | — |
| KMS | Database encryption key (auto-rotation on) | self | Yes | — |
| KMS | Certificate secret encryption key (auto-rotation on) | self | Yes | — |
| KMS | Queue encryption key (auto-rotation on) | self | Yes | — |
| CodeBuild | `esocial-<stage>-migrations` migration hook | — | Yes | `retentionDays` |
| CloudWatch | 3 alarms (DLQ, retry, timeout) per stage | — | Yes | — |
| CloudWatch | 1 dashboard per stage | — | Yes | — |

Log retention days by stage (sourced from config files):

| Stage | `retentionDays` |
| --- | --- |
| `qualification` | 14 |
| `restricted-production` | 30 |
| `production` | 365 |

SQS redrive: `SubmitRequestQueue`, `RetryQueue`, and `ReplayQueue` each have a
`RedrivePolicy` pointing at `SubmitDlq` with `maxReceiveCount: 3`. EventBridge
`AuditRule` matches sources `esocial.submission` and `esocial.retorno` and
delivers to `SpoolQueue`.

## Local Dev Stack

`docker-compose.dev.yml` provides a local analogue of the AWS production services.

| Prod AWS resource | Local equivalent | Notes |
| --- | --- | --- |
| RDS PostgreSQL 16 (`esocial` schema) | `postgres:16` container, database `esocial_dev`, port 5432 | Credentials: `postgres/postgres`. `npm run migrate:dev` applies migrations from zero. |
| SQS FIFO queues | LocalStack 3.8 (`sqs` service), port 4566 | Queue names unchanged; use `AWS_DEFAULT_REGION=us-east-1`. |
| EventBridge custom bus | LocalStack 3.8 (`events` service), port 4566 | Same bus name, LocalStack endpoint. |
| Secrets Manager | LocalStack 3.8 (`secretsmanager` service), port 4566 | Secret ARNs use LocalStack format. |
| KMS keys | LocalStack 3.8 (`kms` service), port 4566 | Test-only keys; no real encryption material. |
| CloudWatch Logs | LocalStack 3.8 (`logs` service), port 4566 | Log group names preserved. |
| eSocial SOAP endpoint (`webservices.esocial.gov.br`) | nginx 1.27-alpine (`soap-stub`) serving WSDL fixtures, port 3010 | Deterministic response stubs; no gov.br calls. No real certificates or production data. |

Run the local stack:

```bash
npm run dev:up      # start all containers
npm run test:e2e    # run e2e suite against local stack
npm run dev:logs    # follow container logs
npm run dev:reset   # reset volumes
npm run dev:down    # tear down containers
```

The local stack must not contain real certificates, production data, or
`gov.br` endpoint calls. The `integration:localstack` harness uses the
LocalStack-compatible queue/event adapters and a temporary PostgreSQL database
to prove submission flow end-to-end without deploying real CDK stacks.

## CDK Reference

The CDK sources and committed review artifacts live under `infra/cdk/`:

| Path | Purpose |
| --- | --- |
| `infra/cdk/src/esocial-stack.ts` | Stage types, Lambda service list, queue/Lambda name helpers, boundary constants. |
| `infra/cdk/src/app.ts` | CDK App entry point; loads governed templates via `CfnInclude`. |
| `infra/cdk/config/qualification.json` | VPC CIDR, subnet CIDRs, retention, alarm thresholds for the qualification stage. |
| `infra/cdk/config/restricted-production.json` | Same for restricted-production. |
| `infra/cdk/config/production.json` | Same for production. |
| `infra/cdk/cdk.out/esocial-qualification.template.json` | Committed deterministic CloudFormation review template (qualification). |
| `infra/cdk/cdk.out/esocial-restricted-production.template.json` | Committed deterministic CloudFormation review template (restricted-production). |

Regenerate and check templates:

```bash
npm run templates:generate
npm run templates:check
npm run cdk:synth
```

Template reproducibility is enforced by `npm run templates:check` in CI. No
`Resource: "*"` grants or IAM action wildcards are permitted; this is asserted by
`node scripts/assert-cdk-iam-scoped.mjs`.
