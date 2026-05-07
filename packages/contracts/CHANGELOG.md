# @esocial/contracts — Changelog

This file follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
conventions and [Semantic Versioning](https://semver.org/).

## [1.0.0] — 2026-05-06

Initial public release.

### Added

- Active eSocial event coverage:
  - **Tables (S-10xx):** S-1000, S-1005, S-1010, S-1020, S-1050, S-1070.
  - **Periodic (S-12xx):** S-1200, S-1202, S-1207, S-1210, S-1280, S-1298, S-1299.
  - **Non-periodic worker:** S-2190, S-2200, S-2205, S-2206, S-2210, S-2220,
    S-2230, S-2240, S-2298, S-2299, S-2300, S-2306, S-2399, S-2400, S-2405,
    S-2410, S-2416, S-2418, S-2420, S-2501.
  - **Exclusion (S-3000).**
  - **Returns (S-50xx):** S-5001, S-5002, S-5011, S-5012, S-5013.
- Branded contract types: `TenantId`, `EventClass`, `IdempotencyKey` (`esocial:v1:*` pattern).
- Envelope families: request, response, spool, audit, retry, DLQ, replay
  (FIFO discipline; tenant-scoped `MessageGroupId`).
- Forward-only migration model with append-only audit and RLS isolation.
- PII redaction taxonomy with runtime / catalog drift gate.

### Notes

- S-1030, S-1040, S-1060 leiaute-blocked; XSD bindings absent from the official
  S-1.3 bundle. Tracked in `docs/events.md` § Blocked and Not-Applicable Events.
- S-1295, S-2250, S-2260, S-5003 evaluated against S-1.3; XSD bindings absent
  from the official bundle. Same tracking section.
- S-3500 resolved as not-applicable; S-3000 covers all event exclusions in S-1.3.
