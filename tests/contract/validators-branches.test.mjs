/**
 * Targeted branch coverage for packages/contracts/dist/dtos/validators.js
 * uncovered paths.
 *
 * Covers:
 *   - validateEsocialSgpRequestDto: non-object candidate (lines 16-17)
 *   - validateEsocialSgpRequestDto: unsupported eventClass (lines 25-26)
 *   - S-2501: empty processTaxBases array (lines 124-126)
 *   - S-1210: missing confirmedTotal (lines 249-251)
 *   - parseEsocialSgpRequestDto: throw path on invalid DTO (line 271)
 *   - S-1050: missing dailyHours (lines 345-349)
 *   - requireNestedStrings: non-object entry in array (lines 370-373)
 *   - requireNestedArrays: non-object entry in array (lines 386-389)
 *   - requireNestedArrays: missing nested array key (lines 390-392)
 *   - requireVariantReceipt: receipt missing for variant (lines 400-401)
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { validateEsocialSgpRequestDto } from '../../packages/contracts/dist/index.js';

// We need parseEsocialSgpRequestDto - import directly from validators
import { parseEsocialSgpRequestDto } from '../../packages/contracts/dist/dtos/validators.js';

const TENANT = '00000000-0000-4000-8000-000000000101';
const SOURCE = 'evt-1';

describe('validateEsocialSgpRequestDto — non-object candidate (lines 16-17)', () => {
  it('returns error for null input', () => {
    const result = validateEsocialSgpRequestDto(null);
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => e.includes('JSON object')));
  });

  it('returns error for string input', () => {
    const result = validateEsocialSgpRequestDto('not-an-object');
    assert.equal(result.ok, false);
  });
});

describe('validateEsocialSgpRequestDto — unsupported eventClass (lines 25-26)', () => {
  it('includes eventClass error for unknown eventClass', () => {
    const result = validateEsocialSgpRequestDto({
      eventClass: 'S-9999',
      tenantId: TENANT,
      sourceEventId: SOURCE,
    });
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => e.includes('eventClass is not supported')));
  });
});

describe('parseEsocialSgpRequestDto — throw path (line 271)', () => {
  it('throws Error for invalid DTO', () => {
    assert.throws(
      () => parseEsocialSgpRequestDto(null),
      (err) => err instanceof Error && err.message.includes('JSON object'),
    );
  });
});

describe('validateEsocialSgpRequestDto — S-2501 empty processTaxBases (lines 124-126)', () => {
  it('includes error for empty processTaxBases array', () => {
    const result = validateEsocialSgpRequestDto({
      eventClass: 'S-2501',
      tenantId: TENANT,
      sourceEventId: SOURCE,
      employerCnpj: '12345678000199',
      processNumber: '12345678901234567890', // 20 digits
      paymentPeriod: '2026-05',
      processTaxBases: [], // empty → triggers error
    });
    assert.equal(result.ok, false);
    assert.ok(
      result.errors.some((e) => e.includes('processTaxBases must contain at least one item')),
      `Expected processTaxBases error, got: ${JSON.stringify(result.errors)}`,
    );
  });
});

describe('validateEsocialSgpRequestDto — S-1210 missing confirmedTotal (lines 249-251)', () => {
  it('includes error when confirmedTotal is missing', () => {
    const result = validateEsocialSgpRequestDto({
      eventClass: 'S-1210',
      tenantId: TENANT,
      sourceEventId: SOURCE,
      employerCnpj: '12345678000199',
      paymentBatchId: 'batch-1',
      paymentBatchStatus: 'CONFIRMED',
      // confirmedTotal is missing → triggers error at lines 249-251
      payments: [],
    });
    assert.equal(result.ok, false);
    assert.ok(
      result.errors.some((e) => e.includes('confirmedTotal is required')),
      `Expected confirmedTotal error, got: ${JSON.stringify(result.errors)}`,
    );
  });
});

describe('validateEsocialSgpRequestDto — S-1050 missing dailyHours (lines 345-349)', () => {
  it('includes error when dailyHours is missing for S-1050', () => {
    const result = validateEsocialSgpRequestDto({
      eventClass: 'S-1050',
      tenantId: TENANT,
      sourceEventId: SOURCE,
      workScheduleCode: 'SCHED-1',
      description: 'A schedule',
      // dailyHours missing → triggers error at lines 345-349
    });
    assert.equal(result.ok, false);
    assert.ok(
      result.errors.some((e) => e.includes('dailyHours is required')),
      `Expected dailyHours error, got: ${JSON.stringify(result.errors)}`,
    );
  });
});

describe('validateEsocialSgpRequestDto — requireNestedStrings non-object entry (lines 370-373)', () => {
  it('includes error when processTaxBases entry is not an object', () => {
    const result = validateEsocialSgpRequestDto({
      eventClass: 'S-2501',
      tenantId: TENANT,
      sourceEventId: SOURCE,
      employerCnpj: '12345678000199',
      processNumber: '12345678901234567890',
      paymentPeriod: '2026-05',
      processTaxBases: ['not-an-object'], // non-object entry → lines 370-373
    });
    assert.equal(result.ok, false);
    assert.ok(
      result.errors.some((e) => e.includes('must be an object')),
      `Expected non-object entry error, got: ${JSON.stringify(result.errors)}`,
    );
  });
});

describe('validateEsocialSgpRequestDto — requireNestedStrings missing key (lines 375-377)', () => {
  it('includes error when processTaxBases entry has missing workerCpf', () => {
    // entry IS an object but missing required key → lines 375-377
    const result = validateEsocialSgpRequestDto({
      eventClass: 'S-2501',
      tenantId: TENANT,
      sourceEventId: SOURCE,
      employerCnpj: '12345678000199',
      processNumber: '12345678901234567890',
      paymentPeriod: '2026-05',
      processTaxBases: [{ referencePeriod: '2026-05' }], // object, but missing workerCpf
    });
    assert.equal(result.ok, false);
    assert.ok(
      result.errors.some((e) => e.includes('workerCpf is required')),
      `Expected workerCpf error, got: ${JSON.stringify(result.errors)}`,
    );
  });
});

describe('validateEsocialSgpRequestDto — requireNestedArrays non-object entry (lines 386-389)', () => {
  it('includes error when S-1202 workers entry is not an object', () => {
    // S-1202 in validatePromotedPeriodicDto calls requireNestedArrays(candidate, errors, 'workers', 'rubrics')
    const result = validateEsocialSgpRequestDto({
      eventClass: 'S-1202',
      tenantId: TENANT,
      sourceEventId: SOURCE,
      employerCnpj: '12345678000199',
      competence: '2026-05',
      payrollRunId: 'run-1',
      payrollRunStatus: 'GENERATED',
      workers: ['not-an-object'], // non-object entry → requireNestedArrays lines 386-389
    });
    assert.equal(result.ok, false);
    assert.ok(
      result.errors.some((e) => e.includes('must be an object')),
      `Expected must-be-an-object error, got: ${JSON.stringify(result.errors)}`,
    );
  });

  it('includes error when S-1202 workers entry has non-array rubrics (lines 390-392)', () => {
    // entry IS an object but nested key is not an array → lines 390-392
    const result = validateEsocialSgpRequestDto({
      eventClass: 'S-1202',
      tenantId: TENANT,
      sourceEventId: SOURCE,
      employerCnpj: '12345678000199',
      competence: '2026-05',
      payrollRunId: 'run-1',
      payrollRunStatus: 'GENERATED',
      workers: [{ rubrics: 'not-an-array' }], // object but rubrics is string
    });
    assert.equal(result.ok, false);
    assert.ok(
      result.errors.some((e) => e.includes('rubrics must be an array')),
      `Expected rubrics error, got: ${JSON.stringify(result.errors)}`,
    );
  });
});

describe('validateEsocialSgpRequestDto — requireVariantReceipt missing receipt (lines 400-401)', () => {
  it('includes originalReceipt error for S-2210 kind=death without originalReceipt', () => {
    // requireVariantReceipt(candidate, errors, 'kind', ['death', 'reopening'], 'originalReceipt')
    // When kind is 'death' and originalReceipt is missing → lines 400-401
    const result = validateEsocialSgpRequestDto({
      eventClass: 'S-2210',
      tenantId: TENANT,
      sourceEventId: SOURCE,
      kind: 'death',
      accidentDate: '2026-05-01',
      // originalReceipt is missing → triggers requireVariantReceipt error
    });
    assert.equal(result.ok, false);
    assert.ok(
      result.errors.some((e) => e.includes('originalReceipt is required for death')),
      `Expected originalReceipt error, got: ${JSON.stringify(result.errors)}`,
    );
  });
});
