# B1 — PR Template and Issue Templates

> **Wave B (repo discipline).** Repo owner. Parallel with A1, A2, B2, D1.
> GitHub UI metadata only — no runtime changes.

## Read first

- [`../plan.md`](../plan.md) — closure target 3.
- `docs/backlog.md` — BL-05, BL-06.
- `AGENTS.md` — done criteria (used verbatim in PR template checklist).
- `CONTRIBUTING.md` — commit style, ADR requirement, done criteria.
- `.github/CODEOWNERS` — reviewer routing already defined.
- `.github/workflows/adr-check.yml` — ADR-check already enforced in CI.
- `SECURITY.md` — linked from the template config.

## Goal

Add a PR template that enforces the AGENTS.md done-criteria checklist and
three issue templates (bug, feature, ADR) that structure the information
needed for effective triage.

## Tasks

### B1.1 — Pull request template

Create `.github/PULL_REQUEST_TEMPLATE.md`:

```markdown
## Summary

<!-- One paragraph: what this PR changes and why. Reference the backlog item or ADR it closes. -->

## Closes

<!-- Backlog item, GitHub issue, or ADR -->
closes #

## Done Criteria

All boxes must be checked before requesting review:

- [ ] `npm test` passes — zero lint warnings (`--max-warnings=0`).
- [ ] `npm run coverage` passes at 90 % (line and function coverage).
- [ ] New behavior covered by deterministic tests (unit + integration or golden).
- [ ] Contract changes include a `packages/contracts/CHANGELOG.md` entry.
- [ ] New PII fields registered in `docs/compliance/pii-catalog.md` and `pii-taxonomy.json`.
- [ ] Failure, retry, and observability documented in `docs/operations.md` or an ADR.
- [ ] Tenant isolation and idempotency documented for any new queue/event path.

## ADR

- [ ] ADR linked: `docs/adrs/<number>-<slug>.md`
- [ ] OR `Decision-Free: true` label applied — one-line reason:
```

### B1.2 — Bug report template

Create `.github/ISSUE_TEMPLATE/bug_report.md`:

```markdown
---
name: Bug report
about: Report a defect in the eSocial service bus
labels: bug
assignees: ''
---

## Environment

- Stage (`qualification` / `restricted_production` / `production`):
- `@esocial/contracts` version:
- Event class (e.g. `S-1299`):
- Node.js version:

## Steps to reproduce

1.
2.
3.

## Expected behaviour

## Actual behaviour

## Relevant logs or error codes

<!-- Paste structured log lines with PII removed. Use fingerprint excerpts (last 8 chars) only.
     Never attach real CPF, CNPJ, salary data, certificates, or private keys. -->

## Additional context
```

### B1.3 — Feature request template

Create `.github/ISSUE_TEMPLATE/feature_request.md`:

```markdown
---
name: Feature request
about: Propose a new capability or backlog item
labels: enhancement
assignees: ''
---

## Motivation

<!-- What customer or operator need does this address? Which event class or workflow is affected? -->

## Proposed change

## Affected components

<!-- packages/contracts, packages/domain, services/*, infra/, docs/ -->

## eSocial event classes involved (if applicable)

## LGPD / PII impact

<!-- Does this introduce new PII fields?
     If yes: field names, sensitivity tier (high/medium/low), which eSocial DTO carries them. -->
- [ ] No new PII fields.
- [ ] New PII fields listed above — will register in `pii-catalog.md` and `pii-taxonomy.json`.

## Acceptance criteria

- [ ]
- [ ]

## ADR required?

<!-- Decision-bearing changes to tsconfig*, migrations, CDK stack, public contracts,
     or service handlers require an ADR. -->
- [ ] ADR will be opened before implementation starts.
- [ ] `Decision-Free: true` — one-line reason:
```

### B1.4 — ADR request template

Create `.github/ISSUE_TEMPLATE/adr_request.md`:

```markdown
---
name: ADR request
about: Propose a new Architecture Decision Record
labels: adr
assignees: ''
---

## Decision title

<!-- Short imperative phrase following ADR naming: "Use X for Y", "Adopt Z over W" -->

## Context

<!-- What forces, constraints, or incidents make a decision necessary now? -->

## Options considered

1.
2.
3.

## Proposed decision

## Consequences

### Positive
### Negative / trade-offs

## Related ADRs

<!-- List doc links to ADRs this decision depends on or supersedes -->
```

### B1.5 — Template config

Create `.github/ISSUE_TEMPLATE/config.yml`:

```yaml
blank_issues_enabled: false
contact_links:
  - name: Security vulnerability
    url: https://github.com/aarusso-nyx/stynx-esocial/security/advisories/new
    about: Report a vulnerability via the security policy (see SECURITY.md).
```

## Primary write scope

- `.github/PULL_REQUEST_TEMPLATE.md` (new)
- `.github/ISSUE_TEMPLATE/bug_report.md` (new)
- `.github/ISSUE_TEMPLATE/feature_request.md` (new)
- `.github/ISSUE_TEMPLATE/adr_request.md` (new)
- `.github/ISSUE_TEMPLATE/config.yml` (new)

## Do not touch

- Workflows — templates are UI metadata only.
- Runtime code, tests, migrations.

## Exit criteria

- PR template enforces AGENTS.md done-criteria checklist verbatim.
- Three issue templates present with appropriate labels and front-matter.
- Template config disables blank issues; links to SECURITY.md advisory URL.
- `npm test` passes (no test changes required — this is docs/config only).

## Verification

```text
ls .github/PULL_REQUEST_TEMPLATE.md
ls .github/ISSUE_TEMPLATE/
cat .github/ISSUE_TEMPLATE/config.yml
```

Report: files created, checklist items count in PR template, issue template
labels and front-matter verified.
