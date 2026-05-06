/**
 * Targeted branch coverage for dispatchExclusionByOriginalClass uncovered paths.
 *
 * The existing batch4 golden test covers 'table' (S-10xx) and 'worker' (S-22xx).
 * This test covers the remaining branches:
 *   - periodic (S-12xx, S-1298, S-1299) with originalCompetence
 *   - benefit (S-24xx) with and without benefitNumber
 *   - process (S-2501) exclusion
 *   - invalid originalEventClass throws DtoValidationError
 *
 * Also covers:
 *   - assertPromotedBenefitProcessVariantHandled with invalid variant
 *   - worker-adapter.js tsvComplement 'autonomous' fallback (line 359)
 *   - benefits-process-exclusion-adapter.js irrf.thirteenthAmount non-null branch
 *   - benefits-process-exclusion-adapter.js groupBasesByWorker same-CPF consolidation
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  assertPromotedBenefitProcessVariantHandled,
  dispatchExclusionByOriginalClass,
  buildS2300,
  buildS2501,
} from '../../packages/domain/dist/index.js';
import {
  buildPromotedBenefitProcessXml,
} from '../../packages/domain/dist/builders/benefits-process-exclusion-adapter.js';
import {
  buildPromotedWorkerXml,
} from '../../packages/domain/dist/builders/worker-adapter.js';
import { DtoValidationError } from '../../packages/domain/dist/builders/common.js';

const BASE_EXCLUSION = {
  eventClass: /** @type {'S-3000'} */ ('S-3000'),
  tenantId: 'tenant-a',
  sourceEventId: 'src-001',
  employerCnpj: '12345678000199',
  originalReceipt: '1.1.0000000000000001000',
  exclusionReason: 'Enviado indevidamente',
};

describe('dispatchExclusionByOriginalClass — uncovered branches', () => {
  it('routes S-1200 to periodic family', () => {
    const result = dispatchExclusionByOriginalClass({
      ...BASE_EXCLUSION,
      originalEventClass: 'S-1200',
      originalCompetence: '2026-04',
    });
    assert.equal(result.targetClassFamily, 'periodic');
    assert.match(result.identityXml, /perApur>2026-04</u);
  });

  it('routes S-1298 to periodic family', () => {
    const result = dispatchExclusionByOriginalClass({
      ...BASE_EXCLUSION,
      originalEventClass: 'S-1298',
      originalCompetence: '2026-01',
    });
    assert.equal(result.targetClassFamily, 'periodic');
  });

  it('routes S-1299 to periodic family', () => {
    const result = dispatchExclusionByOriginalClass({
      ...BASE_EXCLUSION,
      originalEventClass: 'S-1299',
      originalCompetence: '2026-03',
    });
    assert.equal(result.targetClassFamily, 'periodic');
  });

  it('routes S-2400 (benefit) to benefit family with benefitNumber', () => {
    const result = dispatchExclusionByOriginalClass({
      ...BASE_EXCLUSION,
      originalEventClass: 'S-2400',
      beneficiaryCpf: '52998224725',
      benefitNumber: 'BEN-001',
    });
    assert.equal(result.targetClassFamily, 'benefit');
    assert.match(result.identityXml, /cpfBenef>/u);
    assert.match(result.identityXml, /nrBeneficio>BEN-001</u);
  });

  it('routes S-2420 (benefit) to benefit family without benefitNumber', () => {
    const result = dispatchExclusionByOriginalClass({
      ...BASE_EXCLUSION,
      originalEventClass: 'S-2420',
      beneficiaryCpf: '52998224725',
    });
    assert.equal(result.targetClassFamily, 'benefit');
    assert.doesNotMatch(result.identityXml, /nrBeneficio/u);
  });

  it('routes S-2501 to process family', () => {
    const result = dispatchExclusionByOriginalClass({
      ...BASE_EXCLUSION,
      originalEventClass: 'S-2501',
    });
    assert.equal(result.targetClassFamily, 'process');
    assert.equal(result.identityXml, '');
  });

  it('throws DtoValidationError for an unknown originalEventClass', () => {
    assert.throws(
      () =>
        dispatchExclusionByOriginalClass({
          ...BASE_EXCLUSION,
          originalEventClass: /** @type {any} */ ('S-9999'),
        }),
      DtoValidationError,
    );
  });
});

describe('assertPromotedBenefitProcessVariantHandled — error path', () => {
  it('returns true for a valid variant', () => {
    const result = assertPromotedBenefitProcessVariantHandled('S-2410', 'retirement');
    assert.equal(result, true);
  });

  it('throws DtoValidationError for an invalid variant', () => {
    assert.throws(
      () => assertPromotedBenefitProcessVariantHandled('S-2410', /** @type {any} */ ('invalid')),
      DtoValidationError,
    );
  });
});

// ---------------------------------------------------------------------------
// worker-adapter.js — tsvComplement 'autonomous' fallback (line 359)
// The golden S-2300 fixture uses 'intern' and builder-periodic-branches covers
// 'council-member'. This test covers the 'autonomous' else branch.
// ---------------------------------------------------------------------------
describe('worker-adapter.js — S-2300 autonomous kind (tsvComplement else branch)', () => {
  it('builds S-2300 with autonomous kind', () => {
    const result = buildS2300({
      eventClass: 'S-2300',
      tenantId: '00000000-0000-0000-0000-000000000100',
      sourceEventId: 'src-autonomous',
      employerCnpj: '12345678000199',
      kind: 'autonomous',
      workerId: 'tsv-worker-auto',
      cpf: '12345678901',
      name: 'TSV Autonomous Worker',
      birthDate: '1970-01-01',
      registration: 'TSV-AUTO-1',
      categoryCode: '731',
      startDate: '2026-05-01',
      role: 'Prestador de Servico',
      salaryAmount: 2000,
    });
    assert.ok(result.xml.includes('evtTSVInicio'), 'Expected correct XML root element');
    assert.ok(!result.xml.includes('infoEstagiario'), 'Expected no intern elements');
    assert.ok(!result.xml.includes('infoTrabCedido'), 'Expected no council elements');
  });
});

// ---------------------------------------------------------------------------
// benefits-process-exclusion-adapter.js — irrf.thirteenthAmount non-null branch
// The golden S-2501 fixture uses irrf without thirteenthAmount.
// This test exercises the non-null branch in processTaxBaseXml (line 351-353).
// ---------------------------------------------------------------------------
describe('benefits-process-exclusion-adapter.js — irrf thirteenthAmount provided', () => {
  it('includes vrCR13 attribute when thirteenthAmount is provided', () => {
    const result = buildS2501({
      eventClass: 'S-2501',
      tenantId: 'tenant-a',
      sourceEventId: 'src-irrf-13',
      employerCnpj: '12345678000199',
      processNumber: '12345678901234567890',
      linkedProcessNumbers: [],
      paymentPeriod: '2026-05',
      processTaxBases: [
        {
          workerCpf: '12345678901',
          referencePeriod: '2026-05',
          monthlyBase: '1000.00',
          thirteenthBase: '0.00',
          contributions: [{ revenueCode: '113851', amount: '110.00' }],
          irrf: [
            {
              revenueCode: '593656',
              amount: '50.00',
              thirteenthAmount: '25.00', // non-null → vrCR13 attribute included
            },
          ],
        },
      ],
    });
    assert.ok(result.xml.includes('vrCR13='), 'Expected vrCR13 attribute for thirteenth IRRF');
  });
});

// ---------------------------------------------------------------------------
// benefits-process-exclusion-adapter.js — groupBasesByWorker same-CPF consolidation
// The golden fixture has single CPF. This covers the Map.get() non-undefined branch.
// ---------------------------------------------------------------------------
describe('benefits-process-exclusion-adapter.js — groupBasesByWorker multi-period', () => {
  it('groups multiple bases for the same worker CPF', () => {
    const result = buildS2501({
      eventClass: 'S-2501',
      tenantId: 'tenant-a',
      sourceEventId: 'src-multi-period',
      employerCnpj: '12345678000199',
      processNumber: '12345678901234567890',
      linkedProcessNumbers: [],
      paymentPeriod: '2026-05',
      processTaxBases: [
        {
          workerCpf: '12345678901',
          referencePeriod: '2026-04',
          monthlyBase: '800.00',
          thirteenthBase: '0.00',
          contributions: [],
          irrf: [],
        },
        {
          workerCpf: '12345678901', // same CPF → triggers grouped.get(key) ?? [] non-undefined branch
          referencePeriod: '2026-05',
          monthlyBase: '1000.00',
          thirteenthBase: '0.00',
          contributions: [],
          irrf: [],
        },
      ],
    });
    // Both periods should appear in the same ideTrab element
    assert.ok(result.xml.includes('2026-04'), 'Expected first period in output');
    assert.ok(result.xml.includes('2026-05'), 'Expected second period in output');
  });
});

// ---------------------------------------------------------------------------
// benefits-process-exclusion-adapter.js — default: assertNever (line 36)
// buildPromotedBenefitProcessXml switch default with unknown eventClass
// ---------------------------------------------------------------------------
describe('benefits-process-exclusion-adapter.js — assertNever default case (line 36)', () => {
  it('throws for unknown eventClass passed to buildPromotedBenefitProcessXml', () => {
    assert.throws(
      () => buildPromotedBenefitProcessXml(
        // @ts-expect-error — intentionally passing invalid eventClass to reach assertNever
        { eventClass: 'S-9999' },
      ),
      /Unhandled discriminated union member/,
    );
  });
});

// ---------------------------------------------------------------------------
// worker-adapter.js — default: assertNever (line 47)
// buildPromotedWorkerXml switch default with unknown eventClass
// ---------------------------------------------------------------------------
describe('worker-adapter.js — assertNever default case (line 47)', () => {
  it('throws for unknown eventClass passed to buildPromotedWorkerXml', () => {
    assert.throws(
      () => buildPromotedWorkerXml(
        // @ts-expect-error — intentionally passing invalid eventClass to reach assertNever
        { eventClass: 'S-9999' },
      ),
      /Unhandled discriminated union member/,
    );
  });
});
