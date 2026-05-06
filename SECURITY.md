# Security Policy

## Scope

This policy covers the `stynx-esocial` service bus: submission handlers, SOAP
transport, XML builders, PKI certificate custody, LGPD privacy services,
retention sweeper, and the HTTP gateway.

**Out of scope:** the SGP payroll/HR system of record, the
`webservices.esocial.gov.br` government endpoint, and any consumer upstream of
the `@esocial/contracts` DTO envelope.

## Supported Versions

| Version | Supported |
| --- | --- |
| `@esocial/contracts` 1.x (current) | Yes |
| Earlier releases | No |

## Reporting a Vulnerability

**Do not open a public GitHub issue for security vulnerabilities.**

Send a report to **security@nyxk.com.br** (or **aarusso@nyxk.com.br** if the
security alias is unavailable). Include:

- A clear description of the vulnerability.
- Steps to reproduce or a proof-of-concept (no live government endpoints required).
- The affected component and version.
- Any CVSS score or severity estimate you can provide.

## Response Timeline

| Severity | Acknowledgement | Initial assessment | Target resolution |
| --- | --- | --- | --- |
| Critical (CVSS ≥ 9.0) | 24 hours | 48 hours | 7 days |
| High (CVSS 7.0–8.9) | 48 hours | 5 business days | 30 days |
| Medium (CVSS 4.0–6.9) | 5 business days | 10 business days | 90 days |
| Low (< 4.0) | 10 business days | Next release cycle | Next release cycle |

## Embargo

We request a 90-day coordinated disclosure window before public release of
vulnerability details, to allow time for a fix and downstream consumer
notification.

## PII Handling in Reports

This system processes Brazilian labor PII (CPF, CNPJ, salary, address,
dependents). If your report includes sample payloads, use **synthetic data
only** — never include real CPF numbers, real CNPJ, real salary data, or real
ICP-Brasil certificate material.

## Certificates and Private Keys

Never attach `.pem`, `.key`, `.pfx`, `.p12`, `.crt`, or PKCS#7 material to
any issue, PR, or email communication. Use fingerprint excerpts (last 8
characters only) to identify certificates in reports, matching the redaction
policy in `packages/domain/src/observability/redaction.ts`.

## Out-of-Scope Reports

The following are explicitly out of scope:

- Denial-of-service against `webservices.esocial.gov.br` (government infrastructure).
- Theoretical attacks with no practical impact on this service.
- Vulnerabilities in SGP or other upstream producers.
- Rate-limiting or brute-force issues against the government SOAP endpoint.
- Issues in the deterministic qualification stub or LocalStack harness (dev-only, no production data).
