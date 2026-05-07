# Release Checklist

Run before tagging a v1.x release.

## Pre-release

- `npm ci` on a clean checkout.
- `npm run build` succeeds for every workspace package.
- `npm run lint` passes (ESLint, boundary canaries, migration canaries,
  blocked-artifact lifecycle).
- `npm test` passes; record the test count in the release notes.
- `npm run coverage` meets the 90 % line/function gate.
- `npm run test:db`, `npm run test:integration`, and
  `npm run integration:localstack` pass.
- `npm run templates:check` and `npm run cdk:synth` are reproducible.
- `npm run sbom` regenerates the CycloneDX/SPDX SBOMs under
  `docs/release/<version>/sbom/`.
- Documentation builds cleanly; cross-links resolve.
- `packages/contracts/CHANGELOG.md` has an entry for the new version.

## Release

- Bump `packages/contracts/package.json` and any dependent workspace versions.
- Commit version bump with a signed commit.
- Create an annotated, signed git tag `v<version>`.
- Publish `@esocial/contracts` from the release workflow with
  `NODE_AUTH_TOKEN`. The workflow runs `ESOCIAL_PROD_CONFIRM=1 npm run
  cdk:synth:production` plus the IAM-scope assertion before publishing and
  attaches `sbom/contracts-active-services.cdx.json` to the GitHub Release.

## Post-release

- Smoke `npm run integration:localstack` against the published artifacts.
- File any follow-up work in `docs/roadmap.md`.

## Security and Data Protection

- Certificate custody is metadata-only in the database; certificate bytes,
  private keys, real certificates, and production payloads are forbidden in git.
- Signing tests use generated local keys only.
- XML hardening rejects DTD, entity declarations, stylesheets, and external
  identifiers before signing or SOAP submission.
- Generated templates include KMS encryption, Secrets Manager placeholders,
  service roles, queue encryption, and private database security groups.
- Non-production SOAP/template paths cannot target `gov.br` endpoints.
- `npm audit --omit=dev --audit-level=high` and `npm run sbom` are CI gates.
- The service database uses schema `esocial` and tenant RLS with
  `app.current_tenant_id`; worker cross-tenant access is limited to the
  `esocial_worker` role.
- Audit and status history tables are append-only.

## Rollback

- Pause SGP request publishing before rollback.
- Drain or pause FIFO request/retry queues; do not delete DLQ evidence.
- Roll back compute/template deployment first, then reconcile pending database
  statuses from audit and spool evidence.
- Do not replay accepted official events through SGP historical paths.
