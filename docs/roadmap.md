# Roadmap

Deferred improvements that are acknowledged gaps but require dedicated planning
effort, external dependencies, or a dedicated release window before implementation.
Each item references the scorecard dimension that surfaced it.

Near-term backlog items (smaller scope, current release cycle) live in
[docs/backlog.md](backlog.md).

---

## CI/CD Enhancements

*Scorecard §11 — acknowledged, deferred.*

| Item | Priority | Notes |
| --- | --- | --- |
| Add CodeQL SAST workflow to `.github/workflows/security.yml` | High | Complements existing OSV/Trivy supply-chain scans; targets source-level vulnerabilities not caught by dependency audits. |
| Wire `coverage-check.mjs` exit code as a `vitest coverage.thresholds` gate | High | The 90 % gate runs as a post-script today, which allows per-project bypass; enforcing it inside vitest config closes the escape hatch. |
| Add release-please + SLSA provenance + signed tag verification | Medium | Automated release notes, reproducible build attestations, and SLSA level 2 for `@esocial/contracts` artifacts. |
| Environment promotion workflow (qualification → restricted-prod → prod) | Medium | Automate gated promotion with required approvals instead of manual `npm run cdk:synth:*` per stage. |

---

## Infrastructure

*Scorecard §12 — acknowledged, deferred.*

| Item | Priority | Notes |
| --- | --- | --- |
| Cross-region RDS read replica + S3 replication for audit exports | High | Current design is single-region; DR plan required before full restricted-production launch. |
| Document RTO/RPO targets in `docs/operations.md` | High | Depends on cross-region DR design above; target: RTO < 4 h, RPO < 1 h for audit data. |
| WAF managed rules in front of `http-gateway` API Gateway | Medium | Protects the operator DLQ/replay endpoint; evaluate AWS WAF v2 Core Rule Set + rate-based rules. |
| Autoscaling policies for RDS | Low | Lambda auto-scales natively; RDS instance sizing is currently static. Revisit at first load-test evidence of saturation. |
| Cost attribution dashboards | Low | `npm run cost:evidence` script exists; needs a CloudWatch or Cost Explorer tag-based dashboard to make spend visible per tenant/stage. |

---

## Security

*Scorecard §10 — acknowledged, deferred.*

| Item | Priority | Notes |
| --- | --- | --- |
| Annual third-party penetration test; attach evidence to release bundle | High | Internal threat model and attack tree are in place; external validation is needed before customer-facing production launch. |
| Certificate rotation automation (Lambda + KMS envelope re-encryption) | Medium | Manual rotation runbook is in `docs/operations.md`; automation deferred to Round 3+. Prerequisite: Secrets Manager rotation Lambda template. |
