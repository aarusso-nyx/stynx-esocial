# Contributing

## Authority Order

Before writing code, read and internalize the authority chain:

1. [AGENTS.md](AGENTS.md) — hard boundaries, non-negotiables, working rules.
2. [docs/architecture.md](docs/architecture.md) — runtime topology and service boundaries.
3. [docs/consumers.md](docs/consumers.md) — producer/consumer contract.
4. [docs/events.md](docs/events.md) — eSocial event coverage and roadmap status.
5. Reference docs under `docs/` — operations, ADRs, compliance.
6. Code — source of truth for implementation.
7. Tests — source of truth for behavior.

The list above is the conflict-resolution order: AGENTS.md wins over
architecture.md wins over code.

## Prerequisites

- Node.js ≥ 20.0.0, < 25 (see `engines` in `package.json`)
- npm ≥ 10.0.0, < 12
- Docker + Docker Compose (for local dev stack)
- `psql` on PATH (for migration scripts)

## Setup

```bash
npm ci
npm run dev:up          # starts Postgres, LocalStack, SOAP stub; runs migrations
npm test                # build + type-check + lint + unit + contract tests
npm run test:e2e        # end-to-end local pipeline (requires dev:up)
npm run dev:down        # tear down local stack
```

## Boundaries

Every contribution must respect these non-negotiables from [AGENTS.md](AGENTS.md):

- **Schema `esocial` only** — never read or write SGP schemas or shared database URLs.
- **No SGP dependency in eSocial routes** — SGP sends DTOs, receives status; it never sees XML, signed payloads, certificates, private keys, or SOAP envelopes.
- **Certificates stay isolated** — no inline PFX/PEM/private keys in application code or DB.
- **Sandbox adapters for all external services** — `webservices.esocial.gov.br` is never called in tests; use the deterministic SOAP stub.
- **Golden XML/WSDL files are byte-sensitive** — change only with a matching test update and explicit reviewer sign-off.

## Commits

All commits must follow [Conventional Commits](https://www.conventionalcommits.org/) format:

```
type(scope): subject
```

**Allowed types:** `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`, `perf`

**Allowed scopes** (non-exhaustive): `round-N`, `s-<code>`, `contracts`, `domain`, `pki`, `sdk`, `infra`, `ops`, `lgpd`, `ci`, `deps`

CI validates the commit range of every PR (`--from base.sha --to head.sha`). Existing history on protected branches is **not** rewritten.

### Historical → Conventional Commits mapping

| Historical style | Conventional Commits equivalent |
| --- | --- |
| `Implement round N batch M <desc>` | `feat(round-N): batch M <desc>` |
| `Promote round N batch M <events>` | `feat(round-N): promote batch M <events>` |
| `chore: execute round N closure tasks` | `chore(round-N): execute closure tasks` |
| `Plan round N <desc>` | `chore(round-N): plan <desc>` |
| `Fix XSD namespace …` | `fix(domain): XSD namespace …` |
| `Update operations.md …` | `docs(ops): …` |
| `Add S-2190 builder` | `feat(s-2190): add builder` |
| `Close round N batch M evidence` | `chore(round-N): close batch M evidence` |

## ADR Requirement

Decision-bearing changes to `tsconfig*`, database migrations, CDK stack,
public contracts (`@esocial/contracts`), or service handler surface require
either:

- A new ADR under `docs/adrs/` linked from the PR description, or
- A `Decision-Free: true` PR label with a one-line justification.

See `docs/adrs/README.md` for ADR format and numbering. The `adr-check.yml`
workflow enforces ADR index consistency on every push.

## Done Criteria

A contribution is ready for review when:

1. `npm test` passes with no warnings (`lint` at `--max-warnings=0`).
2. `npm run coverage` meets the 90 % line/function threshold.
3. New behavior is covered by deterministic tests (unit + at least one integration or golden test).
4. Contract changes are reflected in `@esocial/contracts` with a CHANGELOG entry.
5. Tenant isolation and idempotency are documented for any new queue/event path.
6. Failure, retry, and observability behavior are documented in `docs/operations.md` or the relevant ADR.
7. PII fields are registered in `docs/compliance/pii-catalog.md` if introduced.

## Pull Request Review

- PRs require at least one review from a [CODEOWNERS](.github/CODEOWNERS) entry for the changed paths.
- CI must be green (unit + integration + lint + coverage + security scan).
- ADR check (`adr-check.yml`) must pass or a `Decision-Free: true` label must be present.
- Deployment template reproducibility (`npm run templates:check`) must pass for CDK changes.

## Event Family Scaffolding

Use the codegen tool to bootstrap a new eSocial event before writing builder
logic:

```bash
npm run dev:family -- S-2190
```

This writes a DTO stub, builder stub, golden-test stub, and fixture under the
established package boundaries, so promotion work starts in the right place.
