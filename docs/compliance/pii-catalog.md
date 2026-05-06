# PII Catalog

> The canonical machine-readable definition lives in `packages/domain/src/observability/pii-taxonomy.json`. Every class listed here must have a corresponding entry with a matching `id`.

| Domain | Data | Source | Stored In | Retention Class | Notes | taxonomy-id |
| --- | --- | --- | --- | --- | --- | --- |
| Tenant | CNPJ, tenant code | SGP onboarding | `esocial.tenant`, DTOs | `regulatory_audit` | Required for regulatory submission. | `cnpj` |
| Worker | CPF, name, worker identifiers | SGP DTOs | event payload hashes, XML artifacts, status evidence | `regulatory_event` | SGP remains system of record. Includes S-2190 preliminary admission CPF. | `cpf` |
| Payroll | remuneration, payment totals, rubrics | SGP DTOs | event records, totalizers | `regulatory_event` | Subject to statutory retention. | `salary` |
| XML Payloads | raw XML, SOAP envelopes, signed payloads | submission pipeline | logs (redacted), DLQ | `regulatory_event` | Bytes are redacted in logs; hashes only in SQL. | `xml_payload` |
| Certificates | certificate fingerprint, secret reference | tenant certificate setup | `esocial.tenant_certificate` | `credential_metadata` | No certificate bytes or private keys in SQL. | `certificate_fingerprint` |
| Certificate Material | private keys, PEM/PFX bytes, secret material | tenant certificate setup | never persisted in SQL | `credential_metadata` | Fully redacted from logs and evidence. | `certificate_material` |
| Operators | actor identifier, replay/triage reason | operator tooling | `esocial.audit_event_log` | `operator_audit` | Redact direct personal data in logs. | |

## Data Minimization Rules

- Persist hashes for XML and SOAP artifacts when bytes are not required for
  replay or statutory evidence.
- Keep source IDs opaque. Do not add SGP foreign keys or shared database URLs.
- Treat logs and SOC 2 evidence as export surfaces that must use redaction by
  default.
