# Documentation Index

This tree documents the standalone eSocial runtime, its SGP integration
contract, and operational evidence.

| Document | Purpose |
| --- | --- |
| [architecture.md](architecture.md) | Product boundary, runtime stack, service surface, data flow, and database rules. |
| [adrs/README.md](adrs/README.md) | Accepted architecture decisions and ADR template. |
| [consumers.md](consumers.md) | Producer/consumer contract for SGP and future backend integrations. |
| [events.md](events.md) | Event-family inventory, coverage, and source locations. |
| [operations.md](operations.md) | Local dev, CI, replay/DLQ, drift, vulnerability triage, and incident runbooks. |
| [sgp-migration.md](sgp-migration.md) | DTO cutover, status consumption, error categories, retry/DLQ, and rollback. |
| [onboarding.md](onboarding.md) | Two-day contributor ramp and command cheat sheet. |
| [glossary.md](glossary.md) | eSocial and service-bus terminology. |
| [release-checklist.md](release-checklist.md) | Release readiness checklist and deferred evidence gates. |
| [templates/README.md](templates/README.md) | Golden XML, WSDL fixture, and byte-sensitive fixture custody. |
| [references.md](references.md) | Local legal/reference corpus routing. |

## Release Evidence

| Bundle | Meaning |
| --- | --- |
| [release/0.1.0/](release/0.1.0/) | Initial production-grade closure evidence. |
| [release/0.2.0/](release/0.2.0/) | Builder promotion and active runtime expansion. |
| [release/0.3.0/](release/0.3.0/) | Local-safe hardening scaffolds. |
| [release/1.0.0/](release/1.0.0/) | Production-slice evidence and blocked artifacts. |
| [release/1.1.0/](release/1.1.0/) | Coverage, property/e2e/perf, governance, SBOM, and DX evidence. |
| [release/1.2.0/](release/1.2.0/) | Documentation hardening and onboarding dry-run evidence. |
