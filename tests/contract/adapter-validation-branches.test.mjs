/**
 * Targeted branch coverage for benefits-process-exclusion-adapter.js
 * validation helper functions that are not exercised by golden tests.
 *
 * Covers:
 *   - processNumberDigits: wrong digit count (not 15 or 20)
 *   - money: non-finite amount (NaN)
 *   - positiveMoney: non-positive amount (zero or negative)
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { buildS2501, buildS1200 } from '../../packages/domain/dist/index.js';

// Valid S2501 base DTO
const BASE_S2501 = {
  eventClass: 'S-2501',
  tenantId: 'tenant-a',
  sourceEventId: 'source-event-S-2501',
  sourceEntityId: 'process-tax-1',
  environment: 'qualification',
  employerCnpj: '12345678000199',
  processNumber: '12345678901234567890', // 20 digits
  linkedProcessNumbers: [],
  paymentPeriod: '2026-05',
  sequenceNumber: 1,
  processTaxBases: [
    {
      workerCpf: '12345678901',
      referencePeriod: '2026-05',
      monthlyBase: '1000.00',
      thirteenthBase: '0.00',
      contributions: [{ revenueCode: '113851', amount: '110.00' }],
      irrf: [{ revenueCode: '593656', amount: '50.00' }],
    },
  ],
};

describe('common.js requireNonEmptyArray throw branch', () => {
  it('rejects empty workers array via buildS1200 (line 36 requireNonEmptyArray throw)', () => {
    assert.throws(
      () =>
        buildS1200({
          eventClass: 'S-1200',
          tenantId: '00000000-0000-0000-0000-000000000100',
          sourceEventId: 'evt-1',
          employerCnpj: '12345678000199',
          competence: '2026-01',
          payrollRunId: '00000000-0000-4000-8000-000000001200',
          payrollRunStatus: 'GENERATED',
          workers: [], // empty — triggers requireNonEmptyArray throw
        }),
      /workers/,
    );
  });
});

describe('benefits-process-exclusion-adapter — validation error branches', () => {
  it('processNumberDigits: rejects processNumber with wrong digit count (not 15 or 20)', () => {
    assert.throws(
      () =>
        buildS2501({
          ...BASE_S2501,
          processNumber: '1234', // only 4 digits
        }),
      /processNumber/,
    );
  });

  it('money: rejects non-finite monthlyBase (NaN input)', () => {
    assert.throws(
      () =>
        buildS2501({
          ...BASE_S2501,
          processTaxBases: [
            { ...BASE_S2501.processTaxBases[0], monthlyBase: 'not-a-number' },
          ],
        }),
      /amount/,
    );
  });

  it('positiveMoney: rejects zero contributions.amount', () => {
    assert.throws(
      () =>
        buildS2501({
          ...BASE_S2501,
          processTaxBases: [
            {
              ...BASE_S2501.processTaxBases[0],
              contributions: [{ revenueCode: '113851', amount: '0' }],
            },
          ],
        }),
      (err) => err !== null,
    );
  });

  it('positiveMoney: rejects negative contributions.amount', () => {
    assert.throws(
      () =>
        buildS2501({
          ...BASE_S2501,
          processTaxBases: [
            {
              ...BASE_S2501.processTaxBases[0],
              contributions: [{ revenueCode: '113851', amount: '-100' }],
            },
          ],
        }),
      (err) => err !== null,
    );
  });
});
