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
