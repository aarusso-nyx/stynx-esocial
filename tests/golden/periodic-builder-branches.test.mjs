/**
 * Targeted branch coverage for src/xml/builders/periodic/index.ts uncovered paths.
 * These tests import from the TypeScript source to cover branches in the .ts file.
 *
 * Mirrors tests/xml/xml-builder-branches.test.mjs (periodic portion) but for .ts source.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  buildPeriodicEvent,
  buildPeriodicEvents,
  PeriodicBuilderValidationError,
} from '../../packages/domain/src/xml/builders/periodic/index.ts';

// ---------------------------------------------------------------------------
// buildPeriodicEvents wrapper
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — buildPeriodicEvents wrapper', () => {
  it('flatMaps inputs to built events', () => {
    const results = buildPeriodicEvents([
      {
        eventClass: 'S-1299',
        tenantId: 'tenant-a',
        competence: '2026-05',
        employerRegistrationNumber: '12345678000199',
        sourceEventId: 'src-1',
        pendingPeriodicEvents: [],
        acceptedEventCounts: { remuneration: 1, payments: 1 },
      },
    ]);
    assert.equal(results.length, 1);
    assert.equal(results[0].eventClass, 'S-1299');
  });
});

// ---------------------------------------------------------------------------
// assertNever default for invalid eventClass
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — assertNever for invalid eventClass', () => {
  it('throws PeriodicBuilderValidationError for unknown eventClass', () => {
    assert.throws(
      () => buildPeriodicEvent({
        eventClass: /** @type {any} */ ('S-9999'),
        tenantId: 'x',
        competence: '2026-01',
        employerRegistrationNumber: '12345678000199',
        sourceEventId: 'x',
      }),
      (e) => e instanceof PeriodicBuilderValidationError && e.name === 'PeriodicBuilderValidationError',
    );
  });
});

// ---------------------------------------------------------------------------
// assertBaseDto validation throws
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — assertBaseDto validation throws', () => {
  const base = {
    eventClass: /** @type {'S-1299'} */ ('S-1299'),
    tenantId: 'x',
    employerRegistrationNumber: '12345678000199',
    sourceEventId: 'x',
    pendingPeriodicEvents: [],
    acceptedEventCounts: { remuneration: 0, payments: 0 },
  };

  it('throws for invalid competence format', () => {
    assert.throws(
      () => buildPeriodicEvent({ ...base, competence: 'bad-format' }),
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('competence'),
    );
  });

  it('throws for unsupported operation', () => {
    assert.throws(
      () => buildPeriodicEvent({ ...base, competence: '2026-01', operation: /** @type {any} */ ('alteracao') }),
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('operation'),
    );
  });

  it('throws for unsupported environment', () => {
    assert.throws(
      () => buildPeriodicEvent({ ...base, competence: '2026-01', environment: /** @type {any} */ ('9') }),
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('environment'),
    );
  });
});

// ---------------------------------------------------------------------------
// requireGeneratedStatus throw
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — requireGeneratedStatus throw', () => {
  it('throws when payrollRunStatus is not GENERATED for S-1200', () => {
    assert.throws(
      () => buildPeriodicEvent({
        eventClass: 'S-1200',
        tenantId: 'x',
        competence: '2026-01',
        employerRegistrationNumber: '12345678000199',
        sourceEventId: 'x',
        payrollRunId: 'run-1',
        payrollRunStatus: /** @type {any} */ ('DRAFT'),
        workers: [{ employeeId: 'e', cpf: '12345678901', registration: 'R', categoryCode: '101',
          rubrics: [{ code: 'R1', kind: 'EARNING', amount: '1.00' }] }],
      }),
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('GENERATED'),
    );
  });
});

// ---------------------------------------------------------------------------
// requirePaidStatus throw
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — requirePaidStatus throw', () => {
  it('throws when paymentBatchStatus is not PAID for S-1210', () => {
    assert.throws(
      () => buildPeriodicEvent({
        eventClass: 'S-1210',
        tenantId: 'x',
        competence: '2026-01',
        employerRegistrationNumber: '12345678000199',
        sourceEventId: 'x',
        paymentBatchId: 'batch-1',
        paymentBatchStatus: /** @type {any} */ ('GENERATED'),
        confirmedTotal: '1000.00',
        payments: [{ employeeId: 'e', cpf: '12345678901', amount: '1000.00', paymentDate: '2026-01-25' }],
      }),
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('PAID'),
    );
  });
});

// ---------------------------------------------------------------------------
// requireBenefitSourceKind throw
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — requireBenefitSourceKind throw', () => {
  it('throws for invalid benefitSourceKind in S-1207', () => {
    assert.throws(
      () => buildPeriodicEvent({
        eventClass: 'S-1207',
        tenantId: 'x',
        competence: '2026-01',
        employerRegistrationNumber: '12345678000199',
        sourceEventId: 'x',
        payrollRunId: 'run-1',
        payrollRunStatus: 'GENERATED',
        benefits: [{
          employeeId: 'e',
          beneficiaryCpf: '12345678901',
          benefitSourceKind: /** @type {any} */ ('INVALID'),
          benefitSourceId: 'src-1',
          benefitNumber: 'BEN-1',
          activeBenefitCount: 1,
          rubrics: [{ code: 'R1', kind: 'EARNING', amount: '1.00' }],
        }],
      }),
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('benefitSourceKind'),
    );
  });
});

// ---------------------------------------------------------------------------
// requireDateValue branches
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — requireDateValue branches', () => {
  const base = {
    eventClass: /** @type {'S-1298'} */ ('S-1298'),
    tenantId: 'x',
    competence: '2026-01',
    employerRegistrationNumber: '12345678000199',
    sourceEventId: 'x',
    acceptedClosureReceipt: '1.1.0000000000000001299',
  };

  it('accepts a Date object (Date-object branch)', () => {
    const result = buildPeriodicEvent({ ...base, acceptedClosureAt: new Date('2026-05-01') });
    assert.ok(Array.isArray(result) && result[0].xml.includes('evtReabreEvPer'));
  });

  it('throws for non-date/non-string (undefined-type branch)', () => {
    assert.throws(
      () => buildPeriodicEvent({ ...base, acceptedClosureAt: /** @type {any} */ (42) }),
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('acceptedClosureAt'),
    );
  });

  it('throws for invalid date string', () => {
    assert.throws(
      () => buildPeriodicEvent({ ...base, acceptedClosureAt: 'not-a-date' }),
      PeriodicBuilderValidationError,
    );
  });
});

// ---------------------------------------------------------------------------
// requireNonNegativeCount throws
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — requireNonNegativeCount throws', () => {
  const base = {
    eventClass: /** @type {'S-1299'} */ ('S-1299'),
    tenantId: 'x',
    competence: '2026-01',
    employerRegistrationNumber: '12345678000199',
    sourceEventId: 'x',
    pendingPeriodicEvents: [],
  };

  it('throws for negative count', () => {
    assert.throws(
      () => buildPeriodicEvent({ ...base, acceptedEventCounts: { remuneration: -1, payments: 0 } }),
      PeriodicBuilderValidationError,
    );
  });

  it('throws for NaN count (string input)', () => {
    assert.throws(
      () => buildPeriodicEvent({ ...base, acceptedEventCounts: { remuneration: /** @type {any} */ ('abc'), payments: 0 } }),
      PeriodicBuilderValidationError,
    );
  });
});

// ---------------------------------------------------------------------------
// requireNonEmptyArray throw
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — requireNonEmptyArray throw', () => {
  it('throws for empty workers array in S-1200', () => {
    assert.throws(
      () => buildPeriodicEvent({
        eventClass: 'S-1200',
        tenantId: 'x',
        competence: '2026-01',
        employerRegistrationNumber: '12345678000199',
        sourceEventId: 'x',
        payrollRunId: 'run-1',
        payrollRunStatus: 'GENERATED',
        workers: [],
      }),
      PeriodicBuilderValidationError,
    );
  });
});

// ---------------------------------------------------------------------------
// requireArray not-an-array throw
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — requireArray not-an-array throw', () => {
  it('throws when pendingPeriodicEvents is not an array', () => {
    assert.throws(
      () => buildPeriodicEvent({
        eventClass: 'S-1299',
        tenantId: 'x',
        competence: '2026-01',
        employerRegistrationNumber: '12345678000199',
        sourceEventId: 'x',
        pendingPeriodicEvents: /** @type {any} */ ('not-an-array'),
        acceptedEventCounts: { remuneration: 0, payments: 0 },
      }),
      PeriodicBuilderValidationError,
    );
  });
});

// ---------------------------------------------------------------------------
// rubricXml quantity branches
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — rubricXml quantity branches', () => {
  const workerBase = {
    eventClass: /** @type {'S-1200'} */ ('S-1200'),
    tenantId: 'x',
    competence: '2026-01',
    employerRegistrationNumber: '12345678000199',
    sourceEventId: 'x',
    payrollRunId: 'run-1',
    payrollRunStatus: /** @type {'GENERATED'} */ ('GENERATED'),
  };

  it('omits qtdRubr when quantity is null', () => {
    const result = buildPeriodicEvent({ ...workerBase,
      workers: [{ employeeId: 'emp-1', cpf: '12345678901', registration: 'REG-1', categoryCode: '101',
        rubrics: [{ code: 'RUB1', kind: 'EARNING', amount: '1000.00', quantity: null }] }] });
    assert.ok(!result[0].xml.includes('qtdRubr'));
  });

  it('includes qtdRubr when quantity is provided', () => {
    const result = buildPeriodicEvent({ ...workerBase,
      workers: [{ employeeId: 'emp-1', cpf: '12345678901', registration: 'REG-1', categoryCode: '101',
        rubrics: [{ code: 'RUB1', kind: 'EARNING', amount: '1000.00', quantity: 5 }] }] });
    assert.ok(result[0].xml.includes('qtdRubr'));
  });
});

// ---------------------------------------------------------------------------
// requireRubricKind throw
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — requireRubricKind throw', () => {
  it('throws for invalid rubric kind in S-1200', () => {
    assert.throws(
      () => buildPeriodicEvent({
        eventClass: 'S-1200',
        tenantId: 'x',
        competence: '2026-01',
        employerRegistrationNumber: '12345678000199',
        sourceEventId: 'x',
        payrollRunId: 'run-1',
        payrollRunStatus: 'GENERATED',
        workers: [{ employeeId: 'emp-1', cpf: '12345678901', registration: 'REG-1', categoryCode: '101',
          rubrics: [{ code: 'RUB1', kind: /** @type {any} */ ('INVALID-KIND'), amount: '1000.00' }] }],
      }),
      PeriodicBuilderValidationError,
    );
  });
});

// ---------------------------------------------------------------------------
// S-1207 activeBenefitCount !== 1 throw
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — S-1207 activeBenefitCount throw', () => {
  it('throws when activeBenefitCount is not 1', () => {
    assert.throws(
      () => buildPeriodicEvent({
        eventClass: 'S-1207',
        tenantId: 'x',
        competence: '2026-01',
        employerRegistrationNumber: '12345678000199',
        sourceEventId: 'x',
        payrollRunId: 'run-1',
        payrollRunStatus: 'GENERATED',
        benefits: [{
          employeeId: 'e',
          beneficiaryCpf: '12345678901',
          benefitSourceKind: 'RETIREMENT',
          benefitSourceId: 'src-1',
          benefitNumber: 'BEN-1',
          activeBenefitCount: 2,
          rubrics: [{ code: 'R1', kind: 'EARNING', amount: '1.00' }],
        }],
      }),
      PeriodicBuilderValidationError,
    );
  });
});

// ---------------------------------------------------------------------------
// S-1210 total reconciliation throw
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — S-1210 total reconciliation throw', () => {
  it('throws when payment totals do not match confirmedTotal', () => {
    assert.throws(
      () => buildPeriodicEvent({
        eventClass: 'S-1210',
        tenantId: 'x',
        competence: '2026-01',
        employerRegistrationNumber: '12345678000199',
        sourceEventId: 'x',
        paymentBatchId: 'batch-1',
        paymentBatchStatus: 'PAID',
        confirmedTotal: '2000.00',
        payments: [{ employeeId: 'e', cpf: '12345678901', amount: '1000.00', paymentDate: '2026-01-25' }],
      }),
      PeriodicBuilderValidationError,
    );
  });
});

// ---------------------------------------------------------------------------
// S-1299 non-empty pendingPeriodicEvents throw
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — S-1299 non-empty pendingPeriodicEvents throw', () => {
  it('throws when pendingPeriodicEvents is non-empty', () => {
    assert.throws(
      () => buildPeriodicEvent({
        eventClass: 'S-1299',
        tenantId: 'x',
        competence: '2026-01',
        employerRegistrationNumber: '12345678000199',
        sourceEventId: 'x',
        pendingPeriodicEvents: ['some-event'],
        acceptedEventCounts: { remuneration: 0, payments: 0 },
      }),
      PeriodicBuilderValidationError,
    );
  });
});

// ---------------------------------------------------------------------------
// moneyFromCents negative value branch
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — moneyFromCents negative value', () => {
  it('handles negative rubric amounts for DEDUCTION', () => {
    const result = buildPeriodicEvent({
      eventClass: 'S-1200',
      tenantId: 'x',
      competence: '2026-01',
      employerRegistrationNumber: '12345678000199',
      sourceEventId: 'x',
      payrollRunId: 'run-1',
      payrollRunStatus: 'GENERATED',
      workers: [{ employeeId: 'emp-1', cpf: '12345678901', registration: 'REG-1', categoryCode: '101',
        rubrics: [{ code: 'RUB1', kind: 'DEDUCTION', amount: '-500.00' }] }],
    });
    assert.ok(result[0].xml.includes('-500.00'));
  });
});

// ---------------------------------------------------------------------------
// cleanText undefined value fallback
// ---------------------------------------------------------------------------
describe('src periodic/index.ts — cleanText undefined value fallback', () => {
  it('uses employeeId as fallback when registration is undefined', () => {
    const result = buildPeriodicEvent({
      eventClass: 'S-1200',
      tenantId: 'x',
      competence: '2026-01',
      employerRegistrationNumber: '12345678000199',
      sourceEventId: 'x',
      payrollRunId: 'run-1',
      payrollRunStatus: 'GENERATED',
      workers: [{ employeeId: 'emp-fallback-ts', cpf: '12345678901', registration: /** @type {any} */ (undefined), categoryCode: '101',
        rubrics: [{ code: 'RUB1', kind: 'EARNING', amount: '1000.00' }] }],
    });
    assert.ok(result[0].xml.includes('emp-fallback-ts'));
  });
});
