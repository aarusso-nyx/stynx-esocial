/**
 * Targeted branch coverage for src/xml/builders/tables/index.ts uncovered paths.
 * These tests import from the TypeScript source to cover branches in the .ts file
 * (which is separate from the .js dist file coverage).
 *
 * Mirrors tests/xml/xml-builder-branches.test.mjs but imports from .ts source.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  buildTableEvent,
  buildTableEvents,
  TableBuilderValidationError,
} from '../../packages/domain/src/xml/builders/tables/index.ts';

// ---------------------------------------------------------------------------
// buildTableEvents wrapper (src)
// ---------------------------------------------------------------------------
describe('src tables/index.ts — buildTableEvents', () => {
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
// assertNever default and TableBuilderValidationError constructor
// ---------------------------------------------------------------------------
describe('src tables/index.ts — assertNever and TableBuilderValidationError', () => {
  it('throws TableBuilderValidationError for unknown eventClass', () => {
    assert.throws(
      () => buildTableEvent({ eventClass: /** @type {any} */ ('S-9999'), tenantId: 'x', sourceEntityId: 'y', competence: '2026-01' }),
      (e) => e instanceof TableBuilderValidationError && e.name === 'TableBuilderValidationError',
    );
  });
});

// ---------------------------------------------------------------------------
// assertBaseDto validation throws
// ---------------------------------------------------------------------------
describe('src tables/index.ts — assertBaseDto validation throws', () => {
  it('throws for invalid competence format', () => {
    assert.throws(
      () => buildTableEvent({ eventClass: 'S-1000', tenantId: 'x', sourceEntityId: 'y', competence: 'bad', employer: { registrationNumber: '12345678000199' } }),
      TableBuilderValidationError,
    );
  });

  it('throws for unsupported operation', () => {
    assert.throws(
      () => buildTableEvent({ eventClass: 'S-1000', tenantId: 'x', sourceEntityId: 'y', competence: '2026-01', operation: /** @type {any} */ ('alteracao'), employer: { registrationNumber: '12345678000199' } }),
      (e) => e instanceof TableBuilderValidationError && e.message.includes('operation'),
    );
  });

  it('throws for unsupported environment value', () => {
    assert.throws(
      () => buildTableEvent({ eventClass: 'S-1000', tenantId: 'x', sourceEntityId: 'y', competence: '2026-01', environment: /** @type {any} */ ('9'), employer: { registrationNumber: '12345678000199' } }),
      (e) => e instanceof TableBuilderValidationError && e.message.includes('environment'),
    );
  });

  it('throws for malformed eventId', () => {
    assert.throws(
      () => buildTableEvent({ eventClass: 'S-1000', tenantId: 'x', sourceEntityId: 'y', competence: '2026-01', eventId: 'INVALID', employer: { registrationNumber: '12345678000199' } }),
      (e) => e instanceof TableBuilderValidationError && e.message.includes('eventId'),
    );
  });
});

// ---------------------------------------------------------------------------
// rubricType switch branches
// ---------------------------------------------------------------------------
describe('src tables/index.ts — rubricType switch variants', () => {
  const baseRubric = {
    eventClass: /** @type {'S-1010'} */ ('S-1010'),
    tenantId: 'x',
    sourceEntityId: 'y',
    competence: '2026-01',
    rubric: { employerRegistrationNumber: '12345678000199', code: 'RUB001', description: 'Test rubric' },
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
// pisPasepIncidence branches
// ---------------------------------------------------------------------------
describe('src tables/index.ts — pisPasepIncidence branches', () => {
  const baseRubric = {
    eventClass: /** @type {'S-1010'} */ ('S-1010'),
    tenantId: 'x',
    sourceEntityId: 'y',
    competence: '2026-01',
    rubric: { employerRegistrationNumber: '12345678000199', code: 'RUB001', description: 'Test', type: /** @type {'earning'} */ ('earning') },
  };

  it('maps null incidence to "11" for earning (default earning branch)', () => {
    const result = buildTableEvent({ ...baseRubric, rubric: { ...baseRubric.rubric, incidences: { codIncPisPasep: /** @type {any} */ (null) } } });
    assert.ok(result.xml.includes('<codIncPisPasep>11</codIncPisPasep>'));
  });

  it('maps null incidence to "00" for deduction (default deduction branch)', () => {
    const result = buildTableEvent({ ...baseRubric, rubric: { ...baseRubric.rubric, type: 'deduction', incidences: { codIncPisPasep: /** @type {any} */ (null) } } });
    assert.ok(result.xml.includes('<codIncPisPasep>00</codIncPisPasep>'));
  });

  it('maps "00" incidence to "00" (zero regex branch)', () => {
    const result = buildTableEvent({ ...baseRubric, rubric: { ...baseRubric.rubric, incidences: { codIncPisPasep: '00' } } });
    assert.ok(result.xml.includes('<codIncPisPasep>00</codIncPisPasep>'));
  });

  it('maps "12" incidence to "12" (passthrough branch)', () => {
    const result = buildTableEvent({ ...baseRubric, rubric: { ...baseRubric.rubric, incidences: { codIncPisPasep: '12' } } });
    assert.ok(result.xml.includes('<codIncPisPasep>12</codIncPisPasep>'));
  });

  it('maps unknown incidence to "11" for informational (fallback earning-family branch)', () => {
    const result = buildTableEvent({ ...baseRubric, rubric: { ...baseRubric.rubric, type: 'informational', incidences: { codIncPisPasep: 'unknown' } } });
    assert.ok(result.xml.includes('<codIncPisPasep>11</codIncPisPasep>'));
  });

  it('maps unknown incidence to "00" for deduction (fallback non-earning branch)', () => {
    const result = buildTableEvent({ ...baseRubric, rubric: { ...baseRubric.rubric, type: 'deduction', incidences: { codIncPisPasep: 'unknown' } } });
    assert.ok(result.xml.includes('<codIncPisPasep>00</codIncPisPasep>'));
  });
});

// ---------------------------------------------------------------------------
// workDuration throw
// ---------------------------------------------------------------------------
describe('src tables/index.ts — workDuration validation throw', () => {
  it('throws for negative dailyHours', () => {
    assert.throws(
      () => buildTableEvent({ eventClass: 'S-1050', tenantId: 'x', sourceEntityId: 'y', competence: '2026-01',
        workSchedule: { employerRegistrationNumber: '12345678000199', code: 'SCH-1', description: 'Test', dailyHours: -1 } }),
      TableBuilderValidationError,
    );
  });
});

// ---------------------------------------------------------------------------
// normalizedProcessNumber short fallback
// ---------------------------------------------------------------------------
describe('src tables/index.ts — normalizedProcessNumber short fallback', () => {
  it('uses fallback when processNumber has fewer than 17 digits', () => {
    const result = buildTableEvent({ eventClass: 'S-1070', tenantId: 'x', sourceEntityId: 'y', competence: '2026-01',
      process: { employerRegistrationNumber: '12345678000199', processNumber: '123', subject: 'Short' } });
    assert.ok(result.xml.includes('12345678901234567'));
  });
});

// ---------------------------------------------------------------------------
// requireString and requireObject throws
// ---------------------------------------------------------------------------
describe('src tables/index.ts — requireString and requireObject throws', () => {
  it('throws for empty required string field', () => {
    assert.throws(
      () => buildTableEvent({ eventClass: 'S-1010', tenantId: 'x', sourceEntityId: 'y', competence: '2026-01',
        rubric: { employerRegistrationNumber: '12345678000199', code: '', description: 'Test', type: 'earning' } }),
      TableBuilderValidationError,
    );
  });

  it('throws for missing employer object', () => {
    assert.throws(
      () => buildTableEvent({ eventClass: 'S-1000', tenantId: 'x', sourceEntityId: 'y', competence: '2026-01' }),
      TableBuilderValidationError,
    );
  });
});

// ---------------------------------------------------------------------------
// Registration fallbacks
// ---------------------------------------------------------------------------
describe('src tables/index.ts — registration fallbacks', () => {
  it('uses fallback for short employer registration', () => {
    const result = buildTableEvent({ eventClass: 'S-1000', tenantId: 'x', sourceEntityId: 'y', competence: '2026-01',
      employer: { registrationNumber: '123' } });
    assert.ok(result.xml.includes('12345678'));
  });

  it('uses fallback for short establishment registration', () => {
    const result = buildTableEvent({ eventClass: 'S-1005', tenantId: 'x', sourceEntityId: 'y', competence: '2026-01',
      establishment: { employerRegistrationNumber: '12345678000199', registrationNumber: '123' } });
    assert.ok(result.xml.includes('12345678000199'));
  });
});
