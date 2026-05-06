/**
 * Targeted branch coverage for specific builder.js files with uncovered branches.
 *
 * Covers:
 *   - s1000/builder.js mapDtoToXmlNodes: optional field fallbacks (??  '0')
 *   - s1200/builder.js buildS1200: payrollRunStatus !== 'GENERATED' throw (lines 21-22)
 *   - s1200/builder.js rubricXml: rubricTableId ?? 'SGP' and worker field fallbacks
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { buildS1000, buildS1200 } from '../../packages/domain/dist/index.js';
import { DtoValidationError } from '../../packages/domain/dist/builders/common.js';

const TENANT = '00000000-0000-4000-8000-000000000101';
const SOURCE_EVENT = 'evt-branch-test';
const SOURCE_ENTITY = 'entity-branch-test';

describe('s1000/builder.js — optional field fallbacks (??  "0" branches)', () => {
  it('uses fallback values when optional fields are omitted', () => {
    // cooperativeIndicator, constructionIndicator, payrollExemptionIndicator,
    // electronicRecordOption all default to '0'
    const result = buildS1000({
      eventClass: 'S-1000',
      tenantId: TENANT,
      sourceEventId: SOURCE_EVENT,
      sourceEntityId: SOURCE_ENTITY,
      employerCnpj: '12345678000199',
      validityStart: '2026-01',
      legalName: 'Test Corp',
      taxClassification: '85',
      // cooperativeIndicator, constructionIndicator, payrollExemptionIndicator,
      // electronicRecordOption are NOT provided → fallback to '0'
    });
    assert.ok(result.xml.includes('<indCoop>0</indCoop>'));
    assert.ok(result.xml.includes('<indConstr>0</indConstr>'));
    assert.ok(result.xml.includes('<indDesFolha>0</indDesFolha>'));
    assert.ok(result.xml.includes('<indOptRegEletron>0</indOptRegEletron>'));
  });

  it('uses provided values when optional fields are given', () => {
    const result = buildS1000({
      eventClass: 'S-1000',
      tenantId: TENANT,
      sourceEventId: SOURCE_EVENT,
      sourceEntityId: SOURCE_ENTITY,
      employerCnpj: '12345678000199',
      validityStart: '2026-01',
      legalName: 'Test Corp',
      taxClassification: '85',
      cooperativeIndicator: '1',
      constructionIndicator: '1',
      payrollExemptionIndicator: '1',
      electronicRecordOption: '1',
    });
    assert.ok(result.xml.includes('<indCoop>1</indCoop>'));
  });
});

describe('s1200/builder.js — payrollRunStatus !== GENERATED throw (lines 21-22)', () => {
  it('throws DtoValidationError when payrollRunStatus is not GENERATED', () => {
    assert.throws(
      () =>
        buildS1200({
          eventClass: 'S-1200',
          tenantId: TENANT,
          sourceEventId: SOURCE_EVENT,
          employerCnpj: '12345678000199',
          competence: '2026-05',
          payrollRunId: 'run-1',
          payrollRunStatus: 'DRAFT', // not GENERATED → throw
          workers: [],
        }),
      (err) => err instanceof DtoValidationError || err.message?.includes('payrollRunStatus'),
    );
  });
});

describe('s1200/builder.js — optional worker field fallbacks', () => {
  it('uses fallback values for establishmentRegistrationNumber and lotationCode', () => {
    const result = buildS1200({
      eventClass: 'S-1200',
      tenantId: TENANT,
      sourceEventId: SOURCE_EVENT,
      employerCnpj: '12345678000199',
      competence: '2026-05',
      payrollRunId: 'run-1',
      payrollRunStatus: 'GENERATED',
      workers: [
        {
          employeeId: 'emp-1',
          cpf: '12345678901',
          registration: 'REG01',
          categoryCode: '101',
          // establishmentRegistrationNumber missing → falls back to dto.employerCnpj
          // lotationCode missing → falls back to 'LOT01'
          rubrics: [
            {
              rubricCode: 'RUB01',
              ideDmDev: 'DM0001',
              amount: 100000, // 1000.00
              // rubricTableId missing → falls back to 'SGP'
              // quantity missing → undefined → returns '1.0000'
            },
          ],
        },
      ],
    });
    assert.ok(result.xml.includes('LOT01'), 'Expected fallback lotation code');
    assert.ok(result.xml.includes('<ideTabRubr>SGP</ideTabRubr>'), 'Expected fallback rubric table');
  });
});
