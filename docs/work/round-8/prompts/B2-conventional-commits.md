# B2 — Conventional Commits and Commitlint

> **Wave B (repo discipline).** Repo owner. Parallel with A1, A2, B1, D1.

## Read first

- [`../plan.md`](../plan.md) — closure target 4.
- `docs/backlog.md` — BL-07.
- `CONTRIBUTING.md` — existing "Commits" section (to be replaced).
- `AGENTS.md` — working rules (authority for commit convention decisions).
- `.github/workflows/ci.yml` — existing lint/test steps.
- Recent git log — understand existing phased naming pattern before replacing.

## Decision (locked)

Adopt **Conventional Commits** with a phased-scope extension. Record this
decision in `docs/work/round-8/decisions/B2-commitlint.md`.

**Type mapping from historical naming:**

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

**Allowed scopes** (non-exhaustive): `round-N`, `s-<code>` (event class),
`contracts`, `domain`, `pki`, `sdk`, `infra`, `ops`, `lgpd`, `ci`, `deps`.

**CI policy:** validate PR-range commits only (`--from base.sha --to head.sha`).
**No history rewrite** — existing protected-branch commits are not touched.

## Tasks

### B2.1 — Install commitlint packages

Add to root `package.json` devDependencies:
- `@commitlint/cli`
- `@commitlint/config-conventional`

Run `npm install` to update `package-lock.json`.

### B2.2 — Create `commitlint.config.mjs`

```js
/** @type {import('@commitlint/types').UserConfig} */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-case': [2, 'always', 'lower-case'],
    'subject-case': [0],          // allow any case in subject line
    'body-max-line-length': [0],  // no line-length enforcement in body
    'footer-max-line-length': [0],
  },
};
```

### B2.3 — Add CI step to `ci.yml`

Add a `commitlint` step inside the `unit` job (or as a separate job) triggered
on `pull_request` events. Validate only the PR range:

```yaml
- name: Lint commit messages
  if: github.event_name == 'pull_request'
  run: |
    npx commitlint \
      --from ${{ github.event.pull_request.base.sha }} \
      --to   ${{ github.event.pull_request.head.sha }} \
      --verbose
```

The step must not run on `push` to `main` (would re-validate merged commits
against historical format). Use the `if:` condition above.

### B2.4 — Update `CONTRIBUTING.md`

Replace the "Commits" section content with the Conventional Commits format and
the mapping table above. Preserve the phased closure examples; show both the
historical form and the new form side by side so contributors with existing
context are not lost.

### B2.5 — Decision record

Create `docs/work/round-8/decisions/B2-commitlint.md` with:
- The type-mapping table.
- The scope list.
- The CI policy rationale (PR-range only, no history rewrite).
- Note: release-please integration is a future roadmap item; this batch only
  adds the linting gate, not automated changelog generation.

## Primary write scope

- `commitlint.config.mjs` (new)
- `package.json` (devDependencies entry)
- `package-lock.json` (updated by npm install)
- `.github/workflows/ci.yml` (add commitlint step)
- `CONTRIBUTING.md` (update Commits section)
- `docs/work/round-8/decisions/B2-commitlint.md` (new)

## Do not touch

- Git history — no rebase or rewrite of any existing commit.
- Runtime packages (domain, contracts, pki-pades, sdk, services).
- Any migration or CDK files.

## Exit criteria

- `npx commitlint --help` resolves with the installed config.
- `commitlint.config.mjs` present with Conventional Commits config + scope rules.
- CI step added; validated on a test PR that its range-only check does not
  reject historical commits on the base branch.
- `CONTRIBUTING.md` updated with Conventional Commits format and mapping table.
- Decision record committed under `docs/work/round-8/decisions/`.
- `npm test` passes (no runtime changes).

## Verification

```text
npx commitlint --from HEAD~1 --to HEAD --verbose
cat commitlint.config.mjs
grep -A5 "commitlint" .github/workflows/ci.yml
grep "Conventional" CONTRIBUTING.md
ls docs/work/round-8/decisions/B2-commitlint.md
```

Report: package installed, config present, CI step wired (PR-range only),
CONTRIBUTING.md updated, decision record committed.
