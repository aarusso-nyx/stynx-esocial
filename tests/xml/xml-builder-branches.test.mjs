/**
 * Targeted branch coverage for xml/builders/tables/index.js and
 * xml/builders/periodic/index.js uncovered paths.
 *
 * Tables index covers:
 *   - buildTableEvents (lines 74-76)
 *   - assertNever default (line 93) via invalid eventClass
 *   - TableBuilderValidationError constructor (lines 98-100)
 *   - assertBaseDto validation throw paths (lines 284-300)
 *   - rubricType switch branches: deduction, informational, informational-deduction (lines 336, 338, 340)
 *   - pisPasepIncidence branches: null raw, '00' raw, '12' raw, unknown raw with various rubricKinds (lines 344-357)
 *   - workDuration throw path (lines 362-363)
 *   - normalizedProcessNumber short digits fallback (line 370)
 *   - requireString throw path (line 375)
 *   - requireObject throw path (line 380)
 *   - employerRegistration short fallback (line 314)
 *   - fullRegistration short fallback (line 318)
 *
 * Periodic index covers:
 *   - buildPeriodicEvents wrapper (lines 80-82)
 *   - assertNever default (lines 98-99) via invalid eventClass
 *   - assertBaseDto validation throws (lines 430-444)
 *   - requireGeneratedStatus throw (line 457-459)
 *   - requirePaidStatus throw (line 461-464)
 *   - requireBenefitSourceKind throw (line 472-475)
 *   - requireDateValue Date-object branch and undefined-type throw (lines 478-486)
 *   - requireNonNegativeCount negative/NaN/string throws (lines 488-497)
 *   - requireNonEmptyArray throw (lines 499-504)
 *   - requireArray not-an-array throw (lines 506-511)
 *   - rubricXml quantity null branch (lines 537-539)
 *   - rubricXml quantity provided branch
 *   - requireRubricKind throw (lines 526-533)
 *   - S-1207 activeBenefitCount !== 1 throw (line 229-231)
 *   - S-1210 total reconciliation throw (lines 288-290)
 *   - S-1299 non-empty pendingPeriodicEvents throw (lines 364-368)
 *   - moneyFromCents negative value branch (lines 607-608)
 *   - cleanText undefined value → fallback (line 560)
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  buildTableEvent,
  buildTableEvents,
  TableBuilderValidationError,
} from '../../packages/domain/dist/xml/builders/tables/index.js';

import {
  buildPeriodicEvent,
  buildPeriodicEvents,
  PeriodicBuilderValidationError,
} from '../../packages/domain/dist/xml/builders/periodic/index.js';

// ---------------------------------------------------------------------------
// tables/index.js — buildTableEvents wrapper (lines 74-76)
// ---------------------------------------------------------------------------
describe('tables/index.js — buildTableEvents', () => {
  it('maps an array of inputs to built events', () => {
    const results = buildTableEvents([
      {
        eventClass: 'S-1000',
        tenantId: '00000000-0000-0000-0000-000000000100',
        sourceEntityId: 'entity-1',
        competence: '2026-01',
        employer: { registrationNumber: '12345678000199' },
      },
    ]);
    assert.equal(results.length, 1);
    assert.equal(results[0].eventClass, 'S-1000');
  });
});

// ---------------------------------------------------------------------------
// tables/index.js — assertNever default (line 93) via TableBuilderValidationError
// ---------------------------------------------------------------------------
describe('tables/index.js — assertNever and TableBuilderValidationError', () => {
  it('throws TableBuilderValidationError for an unknown eventClass', () => {
    assert.throws(
      () => buildTableEvent({ eventClass: /** @type {any} */ ('S-9999'), tenantId: 'x', sourceEntityId: 'y', competence: '2026-01' }),
      (e) => e instanceof TableBuilderValidationError && e.name === 'TableBuilderValidationError',
    );
  });

  it('TableBuilderValidationError has correct name property (constructor coverage)', () => {
    const err = new TableBuilderValidationError('test error');
    assert.equal(err.name, 'TableBuilderValidationError');
    assert.equal(err.message, 'test error');
    assert.ok(err instanceof Error);
  });
});

// ---------------------------------------------------------------------------
// tables/index.js — assertBaseDto validation throw paths (lines 284-300)
// ---------------------------------------------------------------------------
describe('tables/index.js — assertBaseDto validation throws', () => {
  it('throws for invalid competence format', () => {
    assert.throws(
      () => buildTableEvent({ eventClass: 'S-1000', tenantId: 'x', sourceEntityId: 'y', competence: 'bad-format', employer: { registrationNumber: '12345678000199' } }),
      TableBuilderValidationError,
    );
  });

  it('throws for unsupported operation', () => {
    assert.throws(
      () => buildTableEvent({ eventClass: 'S-1000', tenantId: 'x', sourceEntityId: 'y', competence: '2026-01', operation: 'alteracao', employer: { registrationNumber: '12345678000199' } }),
      (e) => e instanceof TableBuilderValidationError && e.message.includes('operation'),
    );
  });

  it('throws for unsupported environment', () => {
    assert.throws(
      () => buildTableEvent({ eventClass: 'S-1000', tenantId: 'x', sourceEntityId: 'y', competence: '2026-01', environment: '9', employer: { registrationNumber: '12345678000199' } }),
      (e) => e instanceof TableBuilderValidationError && e.message.includes('environment'),
    );
  });

  it('throws for invalid eventId format', () => {
    assert.throws(
      () => buildTableEvent({ eventClass: 'S-1000', tenantId: 'x', sourceEntityId: 'y', competence: '2026-01', eventId: 'INVALID-ID', employer: { registrationNumber: '12345678000199' } }),
      (e) => e instanceof TableBuilderValidationError && e.message.includes('eventId'),
    );
  });
});

// ---------------------------------------------------------------------------
// tables/index.js — rubricType switch branches (lines 336-341)
// The golden fixture only covers 'earning' (default). Cover the rest.
// ---------------------------------------------------------------------------
describe('tables/index.js — rubricType switch variants', () => {
  const baseRubric = {
    eventClass: /** @type {'S-1010'} */ ('S-1010'),
    tenantId: 'x',
    sourceEntityId: 'y',
    competence: '2026-01',
    rubric: {
      employerRegistrationNumber: '12345678000199',
      code: 'RUB001',
      description: 'Test rubric',
    },
  };

  it('maps type "deduction" to tpRubr=2', () => {
    const result = buildTableEvent({ ...baseRubric, rubric: { ...baseRubric.rubric, type: 'deduction' } });
    assert.ok(result.xml.includes('<tpRubr>2</tpRubr>'));
  });

  it('maps type "informational" to tpRubr=3', () => {
    const result = buildTableEvent({ ...baseRubric, rubric: { ...baseRubric.rubric, type: 'informational' } });
    assert.ok(result.xml.includes('<tpRubr>3</tpRubr>'));
  });

  it('maps type "informational-deduction" to tpRubr=4', () => {
    const result = buildTableEvent({ ...baseRubric, rubric: { ...baseRubric.rubric, type: 'informational-deduction' } });
    assert.ok(result.xml.includes('<tpRubr>4</tpRubr>'));
  });
});

// ---------------------------------------------------------------------------
// tables/index.js — pisPasepIncidence branches (lines 344-357)
// ---------------------------------------------------------------------------
describe('tables/index.js — pisPasepIncidence branches', () => {
  const baseRubric = {
    eventClass: /** @type {'S-1010'} */ ('S-1010'),
    tenantId: 'x',
    sourceEntityId: 'y',
    competence: '2026-01',
    rubric: {
      employerRegistrationNumber: '12345678000199',
      code: 'RUB001',
      description: 'Test rubric',
      type: 'earning',
    },
  };

  it('maps null incidence to "11" for earning (default earning branch)', () => {
    const result = buildTableEvent({
      ...baseRubric,
      rubric: { ...baseRubric.rubric, type: 'earning', incidences: { codIncPisPasep: null } },
    });
    assert.ok(result.xml.includes('<codIncPisPasep>11</codIncPisPasep>'));
  });

  it('maps null incidence to "00" for deduction (default deduction branch)', () => {
    const result = buildTableEvent({
      ...baseRubric,
      rubric: { ...baseRubric.rubric, type: 'deduction', incidences: { codIncPisPasep: null } },
    });
    assert.ok(result.xml.includes('<codIncPisPasep>00</codIncPisPasep>'));
  });

  it('maps "00" incidence to "00" (zero regex branch)', () => {
    const result = buildTableEvent({
      ...baseRubric,
      rubric: { ...baseRubric.rubric, incidences: { codIncPisPasep: '00' } },
    });
    assert.ok(result.xml.includes('<codIncPisPasep>00</codIncPisPasep>'));
  });

  it('maps "12" incidence to "12" (passthrough branch)', () => {
    const result = buildTableEvent({
      ...baseRubric,
      rubric: { ...baseRubric.rubric, incidences: { codIncPisPasep: '12' } },
    });
    assert.ok(result.xml.includes('<codIncPisPasep>12</codIncPisPasep>'));
  });

  it('maps "13" incidence to "13" (passthrough branch)', () => {
    const result = buildTableEvent({
      ...baseRubric,
      rubric: { ...baseRubric.rubric, incidences: { codIncPisPasep: '13' } },
    });
    assert.ok(result.xml.includes('<codIncPisPasep>13</codIncPisPasep>'));
  });

  it('maps unknown incidence to "11" for informational (fallback earning-family branch)', () => {
    const result = buildTableEvent({
      ...baseRubric,
      rubric: { ...baseRubric.rubric, type: 'informational', incidences: { codIncPisPasep: 'unknown-value' } },
    });
    assert.ok(result.xml.includes('<codIncPisPasep>11</codIncPisPasep>'));
  });

  it('maps unknown incidence to "00" for deduction (fallback non-earning branch)', () => {
    const result = buildTableEvent({
      ...baseRubric,
      rubric: { ...baseRubric.rubric, type: 'deduction', incidences: { codIncPisPasep: 'unknown-value' } },
    });
    assert.ok(result.xml.includes('<codIncPisPasep>00</codIncPisPasep>'));
  });
});

// ---------------------------------------------------------------------------
// tables/index.js — workDuration throw path (line 362-363)
// ---------------------------------------------------------------------------
describe('tables/index.js — workDuration validation throw', () => {
  it('throws for negative dailyHours', () => {
    assert.throws(
      () => buildTableEvent({
        eventClass: 'S-1050',
        tenantId: 'x',
        sourceEntityId: 'y',
        competence: '2026-01',
        workSchedule: {
          employerRegistrationNumber: '12345678000199',
          code: 'SCH-1',
          description: 'Test schedule',
          dailyHours: -1,
        },
      }),
      (e) => e instanceof TableBuilderValidationError && e.message.includes('dailyHours'),
    );
  });

  it('throws for NaN dailyHours', () => {
    assert.throws(
      () => buildTableEvent({
        eventClass: 'S-1050',
        tenantId: 'x',
        sourceEntityId: 'y',
        competence: '2026-01',
        workSchedule: {
          employerRegistrationNumber: '12345678000199',
          code: 'SCH-1',
          description: 'Test schedule',
          dailyHours: 'not-a-number',
        },
      }),
      TableBuilderValidationError,
    );
  });
});

// ---------------------------------------------------------------------------
// tables/index.js — normalizedProcessNumber short fallback (line 370)
// ---------------------------------------------------------------------------
describe('tables/index.js — normalizedProcessNumber short fallback', () => {
  it('uses fallback when processNumber has fewer than 17 digits', () => {
    const result = buildTableEvent({
      eventClass: 'S-1070',
      tenantId: 'x',
      sourceEntityId: 'y',
      competence: '2026-01',
      process: {
        employerRegistrationNumber: '12345678000199',
        processNumber: '123',
        subject: 'Short process',
      },
    });
    assert.ok(result.xml.includes('12345678901234567'), 'Expected fallback process number');
  });
});

// ---------------------------------------------------------------------------
// tables/index.js — requireString and requireObject throw paths (lines 375, 380)
// ---------------------------------------------------------------------------
describe('tables/index.js — requireString and requireObject throws', () => {
  it('throws for empty required string field (rubric.code)', () => {
    assert.throws(
      () => buildTableEvent({
        eventClass: 'S-1010',
        tenantId: 'x',
        sourceEntityId: 'y',
        competence: '2026-01',
        rubric: {
          employerRegistrationNumber: '12345678000199',
          code: '',
          description: 'Test',
          type: 'earning',
        },
      }),
      (e) => e instanceof TableBuilderValidationError && e.message.includes('rubric.code'),
    );
  });

  it('throws for missing employer object for S-1000', () => {
    assert.throws(
      () => buildTableEvent({
        eventClass: 'S-1000',
        tenantId: 'x',
        sourceEntityId: 'y',
        competence: '2026-01',
      }),
      (e) => e instanceof TableBuilderValidationError && e.message.includes('employer'),
    );
  });
});

// ---------------------------------------------------------------------------
// tables/index.js — registration fallbacks (lines 314, 318)
// ---------------------------------------------------------------------------
describe('tables/index.js — registration number fallbacks', () => {
  it('uses fallback for short employer registration (< 8 digits)', () => {
    const result = buildTableEvent({
      eventClass: 'S-1000',
      tenantId: 'x',
      sourceEntityId: 'y',
      competence: '2026-01',
      employer: { registrationNumber: '123' },
    });
    assert.ok(result.xml.includes('12345678'), 'Expected fallback employer registration');
  });

  it('uses fallback for short establishment registration (< 14 digits)', () => {
    const result = buildTableEvent({
      eventClass: 'S-1005',
      tenantId: 'x',
      sourceEntityId: 'y',
      competence: '2026-01',
      establishment: {
        employerRegistrationNumber: '12345678000199',
        registrationNumber: '123',
      },
    });
    assert.ok(result.xml.includes('12345678000199'), 'Expected fallback establishment registration');
  });
});

// ===========================================================================
// periodic/index.js
// ===========================================================================

// ---------------------------------------------------------------------------
// periodic/index.js — buildPeriodicEvents wrapper (lines 80-82)
// ---------------------------------------------------------------------------
describe('periodic/index.js — buildPeriodicEvents wrapper', () => {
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
// periodic/index.js — assertNever default (lines 98-99)
// ---------------------------------------------------------------------------
describe('periodic/index.js — assertNever for invalid eventClass', () => {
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
// periodic/index.js — assertBaseDto validation throws (lines 430-444)
// ---------------------------------------------------------------------------
describe('periodic/index.js — assertBaseDto validation throws', () => {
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
      () => buildPeriodicEvent({ ...base, competence: '2026-01', operation: 'alteracao' }),
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('operation'),
    );
  });

  it('throws for unsupported environment', () => {
    assert.throws(
      () => buildPeriodicEvent({ ...base, competence: '2026-01', environment: '9' }),
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('environment'),
    );
  });
});

// ---------------------------------------------------------------------------
// periodic/index.js — requireGeneratedStatus throw (lines 456-459)
// ---------------------------------------------------------------------------
describe('periodic/index.js — requireGeneratedStatus throw', () => {
  it('throws when payrollRunStatus is not GENERATED for S-1202', () => {
    assert.throws(
      () => buildPeriodicEvent({
        eventClass: 'S-1202',
        tenantId: 'x',
        competence: '2026-01',
        employerRegistrationNumber: '12345678000199',
        sourceEventId: 'x',
        payrollRunId: 'run-1',
        payrollRunStatus: 'DRAFT',
        workers: [{ employeeId: 'e', cpf: '12345678901', registration: 'R', categoryCode: '101',
          rubrics: [{ code: 'R1', kind: 'EARNING', amount: '1.00' }] }],
      }),
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('GENERATED'),
    );
  });
});

// ---------------------------------------------------------------------------
// periodic/index.js — requirePaidStatus throw (lines 461-464)
// ---------------------------------------------------------------------------
describe('periodic/index.js — requirePaidStatus throw', () => {
  it('throws when paymentBatchStatus is not PAID for S-1210', () => {
    assert.throws(
      () => buildPeriodicEvent({
        eventClass: 'S-1210',
        tenantId: 'x',
        competence: '2026-01',
        employerRegistrationNumber: '12345678000199',
        sourceEventId: 'x',
        paymentBatchId: 'batch-1',
        paymentBatchStatus: 'GENERATED',
        confirmedTotal: '1000.00',
        payments: [{ employeeId: 'e', cpf: '12345678901', amount: '1000.00', paymentDate: '2026-01-25' }],
      }),
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('PAID'),
    );
  });
});

// ---------------------------------------------------------------------------
// periodic/index.js — requireBenefitSourceKind throw (lines 472-475)
// ---------------------------------------------------------------------------
describe('periodic/index.js — requireBenefitSourceKind throw', () => {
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
// periodic/index.js — requireDateValue branches (lines 478-486)
// ---------------------------------------------------------------------------
describe('periodic/index.js — requireDateValue branches', () => {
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
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('acceptedClosureAt'),
    );
  });
});

// ---------------------------------------------------------------------------
// periodic/index.js — requireNonNegativeCount throws (lines 488-497)
// ---------------------------------------------------------------------------
describe('periodic/index.js — requireNonNegativeCount throws', () => {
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
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('non-negative'),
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
// periodic/index.js — requireNonEmptyArray throw (lines 499-504)
// ---------------------------------------------------------------------------
describe('periodic/index.js — requireNonEmptyArray throw', () => {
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
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('workers'),
    );
  });
});

// ---------------------------------------------------------------------------
// periodic/index.js — requireArray not-an-array throw (lines 506-511)
// ---------------------------------------------------------------------------
describe('periodic/index.js — requireArray not-an-array throw', () => {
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
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('array'),
    );
  });
});

// ---------------------------------------------------------------------------
// periodic/index.js — rubricXml quantity branches (lines 537-539)
// ---------------------------------------------------------------------------
describe('periodic/index.js — rubricXml quantity branches', () => {
  const workerBase = {
    eventClass: /** @type {'S-1200'} */ ('S-1200'),
    tenantId: 'x',
    competence: '2026-01',
    employerRegistrationNumber: '12345678000199',
    sourceEventId: 'x',
    payrollRunId: 'run-1',
    payrollRunStatus: 'GENERATED',
  };

  it('omits qtdRubr when quantity is null', () => {
    const result = buildPeriodicEvent({
      ...workerBase,
      workers: [{
        employeeId: 'emp-1',
        cpf: '12345678901',
        registration: 'REG-1',
        categoryCode: '101',
        rubrics: [{ code: 'RUB1', kind: 'EARNING', amount: '1000.00', quantity: null }],
      }],
    });
    assert.ok(!result[0].xml.includes('qtdRubr'), 'Expected no qtdRubr for null quantity');
  });

  it('includes qtdRubr when quantity is provided', () => {
    const result = buildPeriodicEvent({
      ...workerBase,
      workers: [{
        employeeId: 'emp-1',
        cpf: '12345678901',
        registration: 'REG-1',
        categoryCode: '101',
        rubrics: [{ code: 'RUB1', kind: 'EARNING', amount: '1000.00', quantity: 5 }],
      }],
    });
    assert.ok(result[0].xml.includes('qtdRubr'), 'Expected qtdRubr for provided quantity');
  });
});

// ---------------------------------------------------------------------------
// periodic/index.js — requireRubricKind throw (lines 526-533)
// ---------------------------------------------------------------------------
describe('periodic/index.js — requireRubricKind throw', () => {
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
        workers: [{
          employeeId: 'emp-1',
          cpf: '12345678901',
          registration: 'REG-1',
          categoryCode: '101',
          rubrics: [{ code: 'RUB1', kind: /** @type {any} */ ('INVALID-KIND'), amount: '1000.00' }],
        }],
      }),
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('rubric'),
    );
  });
});

// ---------------------------------------------------------------------------
// periodic/index.js — S-1207 activeBenefitCount !== 1 throw (line 229-231)
// ---------------------------------------------------------------------------
describe('periodic/index.js — S-1207 activeBenefitCount validation throw', () => {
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
          employeeId: 'emp-1',
          beneficiaryCpf: '12345678901',
          benefitSourceKind: 'RETIREMENT',
          benefitSourceId: 'src-1',
          benefitNumber: 'BEN-1',
          activeBenefitCount: 2,
          rubrics: [{ code: 'R1', kind: 'EARNING', amount: '1.00' }],
        }],
      }),
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('S-1207'),
    );
  });
});

// ---------------------------------------------------------------------------
// periodic/index.js — S-1210 total reconciliation throw (lines 288-290)
// ---------------------------------------------------------------------------
describe('periodic/index.js — S-1210 total reconciliation throw', () => {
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
        payments: [{
          employeeId: 'emp-1',
          cpf: '12345678901',
          amount: '1000.00',
          paymentDate: '2026-01-25',
        }],
      }),
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('vrLiq total'),
    );
  });
});

// ---------------------------------------------------------------------------
// periodic/index.js — S-1299 non-empty pendingPeriodicEvents throw (lines 364-368)
// ---------------------------------------------------------------------------
describe('periodic/index.js — S-1299 non-empty pendingPeriodicEvents throw', () => {
  it('throws when pendingPeriodicEvents is non-empty', () => {
    assert.throws(
      () => buildPeriodicEvent({
        eventClass: 'S-1299',
        tenantId: 'x',
        competence: '2026-01',
        employerRegistrationNumber: '12345678000199',
        sourceEventId: 'x',
        pendingPeriodicEvents: ['some-pending-event'],
        acceptedEventCounts: { remuneration: 0, payments: 0 },
      }),
      (e) => e instanceof PeriodicBuilderValidationError && e.message.includes('S-1299'),
    );
  });
});

// ---------------------------------------------------------------------------
// periodic/index.js — moneyFromCents negative value branch (lines 607-608)
// Reached via S-1200 with negative rubric amount (DEDUCTION)
// ---------------------------------------------------------------------------
describe('periodic/index.js — moneyFromCents negative value', () => {
  it('handles negative rubric amounts for DEDUCTION', () => {
    const result = buildPeriodicEvent({
      eventClass: 'S-1200',
      tenantId: 'x',
      competence: '2026-01',
      employerRegistrationNumber: '12345678000199',
      sourceEventId: 'x',
      payrollRunId: 'run-1',
      payrollRunStatus: 'GENERATED',
      workers: [{
        employeeId: 'emp-1',
        cpf: '12345678901',
        registration: 'REG-1',
        categoryCode: '101',
        rubrics: [{ code: 'RUB1', kind: 'DEDUCTION', amount: '-500.00' }],
      }],
    });
    assert.ok(result[0].xml.includes('-500.00'), 'Expected negative amount in XML');
  });
});

// ---------------------------------------------------------------------------
// periodic/index.js — cleanText undefined value fallback (line 560-561)
// Reached when worker.registration is undefined
// ---------------------------------------------------------------------------
describe('periodic/index.js — cleanText undefined value fallback', () => {
  it('uses employeeId as fallback when registration is undefined', () => {
    const result = buildPeriodicEvent({
      eventClass: 'S-1200',
      tenantId: 'x',
      competence: '2026-01',
      employerRegistrationNumber: '12345678000199',
      sourceEventId: 'x',
      payrollRunId: 'run-1',
      payrollRunStatus: 'GENERATED',
      workers: [{
        employeeId: 'emp-fallback-1',
        cpf: '12345678901',
        registration: /** @type {any} */ (undefined),
        categoryCode: '101',
        rubrics: [{ code: 'RUB1', kind: 'EARNING', amount: '1000.00' }],
      }],
    });
    assert.ok(result[0].xml.includes('emp-fallback-1'), 'Expected fallback employeeId in matricula');
  });
});
