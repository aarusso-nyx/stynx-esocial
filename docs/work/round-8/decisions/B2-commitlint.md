# Decision: Adopt Conventional Commits with commitlint

**Date:** 2026-05-06  
**Batch:** Round 8 B2  
**Status:** Decided

## Decision
Adopt Conventional Commits format enforced by commitlint, PR-range only.

## Type-mapping (historical → new)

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

## Allowed scopes (non-exhaustive)
`round-N`, `s-<code>`, `contracts`, `domain`, `pki`, `sdk`, `infra`, `ops`, `lgpd`, `ci`, `deps`

## CI policy
Validate PR-range commits only (`--from base.sha --to head.sha`). No history rewrite of existing protected-branch commits.

## Notes
Release-please integration is a future roadmap item; this batch only adds the linting gate.
