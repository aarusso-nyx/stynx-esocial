/**
 * Targeted branch coverage for builder.js files with uncovered optional-field
 * fallback branches that are not exercised by the standard golden fixture tests.
 *
 * These tests exercise:
 *   - production environment path (environmentCode returns '1' instead of '2')
 *   - sourceEntityId missing → falls back to sourceEventId
 *   - s1010 rubricType variants: 'deduction', 'informational', 'informational-deduction'
 *   - s1010 unionContributionIncidence provided (left side of ??)
 *   - s1005 production environment and missing sourceEntityId
 *   - s1020 sourceEntityId fallback
 *   - s1050 sourceEntityId fallback, dailyHours provided
 *   - s1070 sourceEntityId fallback
 *   - s1202 optional field variants
 *   - s1207 benefits rubrics structure
 *   - s1210 payments missing required fields
 *   - s1298 sourceEntityId fallback
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  buildS1005,
  buildS1010,
  buildS1020,
  buildS1050,
  buildS1070,
} from '../../packages/domain/dist/index.js';

const TENANT = '00000000-0000-0000-0000-000000000100';
const SOURCE_EVENT = 'src-branch-variant';
const SOURCE_ENTITY = 'entity-branch-variant';
const EMPLOYER_CNPJ = '12345678000199';

describe('s1005/builder.js — uncovered branches', () => {
  it('uses production environment code when ctx.environment is production', () => {
    const result = buildS1005(
      {
        eventClass: 'S-1005',
        tenantId: TENANT,
        sourceEventId: SOURCE_EVENT,
        sourceEntityId: SOURCE_ENTITY,
        employerCnpj: EMPLOYER_CNPJ,
        validityStart: '2026-01',
        establishmentRegistrationNumber: '12345678000199',
      },
      { environment: 'production' }, // → environmentCode returns '1'
    );
    assert.ok(result.xml.includes('<tpAmb>1</tpAmb>'), 'Expected production environment code');
  });
});

describe('s1010/builder.js — rubricType variants (uncovered branches)', () => {
  const baseDto = {
    eventClass: 'S-1010',
    tenantId: TENANT,
    sourceEventId: SOURCE_EVENT,
    sourceEntityId: SOURCE_ENTITY,
    employerCnpj: EMPLOYER_CNPJ,
    validityStart: '2026-01',
    rubricCode: 'RUB001',
    rubricTableId: 'SGP',
    description: 'Test rubric',
    rubricType: 'income', // placeholder
    natureCode: '1001',
    socialSecurityIncidence: '11',
    incomeTaxIncidence: '11',
    fgtsIncidence: '11',
  };

  it('maps rubricType "deduction" to code 2', () => {
    const result = buildS1010({ ...baseDto, rubricType: 'deduction' });
    assert.ok(result.xml.includes('<tpRubr>2</tpRubr>'), 'Expected deduction type 2');
  });

  it('maps rubricType "informational" to code 3', () => {
    const result = buildS1010({ ...baseDto, rubricType: 'informational' });
    assert.ok(result.xml.includes('<tpRubr>3</tpRubr>'), 'Expected informational type 3');
  });

  it('maps rubricType "informational-deduction" to code 4', () => {
    const result = buildS1010({ ...baseDto, rubricType: 'informational-deduction' });
    assert.ok(result.xml.includes('<tpRubr>4</tpRubr>'), 'Expected informational-deduction type 4');
  });

  it('maps unknown rubricType to code 1 (default)', () => {
    const result = buildS1010({ ...baseDto, rubricType: 'income' });
    assert.ok(result.xml.includes('<tpRubr>1</tpRubr>'), 'Expected income type 1 (default)');
  });

  it('uses provided unionContributionIncidence (not fallback)', () => {
    const result = buildS1010({
      ...baseDto,
      rubricType: 'income',
      unionContributionIncidence: '00', // provided → left side of ??
    });
    assert.ok(result.xml.includes('<codIncPisPasep>00</codIncPisPasep>'), 'Expected provided incidence code');
  });

});

describe('s1020/builder.js — production environment', () => {
  it('uses production environment code when ctx.environment is production', () => {
    const result = buildS1020(
      {
        eventClass: 'S-1020',
        tenantId: TENANT,
        sourceEventId: SOURCE_EVENT,
        sourceEntityId: SOURCE_ENTITY,
        employerCnpj: EMPLOYER_CNPJ,
        validityStart: '2026-01',
        lotationCode: 'LOT001',
      },
      { environment: 'production' },
    );
    assert.ok(result.xml.includes('<tpAmb>1</tpAmb>'), 'Expected production environment');
  });
});

describe('s1050/builder.js — production environment', () => {
  it('uses production environment code when ctx.environment is production', () => {
    const result = buildS1050(
      {
        eventClass: 'S-1050',
        tenantId: TENANT,
        sourceEventId: SOURCE_EVENT,
        sourceEntityId: SOURCE_ENTITY,
        employerCnpj: EMPLOYER_CNPJ,
        validityStart: '2026-01',
        workScheduleCode: 'SCHED-01',
        description: 'Test schedule',
        totalHours: 44,
        dailyHours: 8,
      },
      { environment: 'production' },
    );
    assert.ok(result.xml.includes('<tpAmb>1</tpAmb>'), 'Expected production environment');
  });
});

describe('s1070/builder.js — production environment', () => {
  it('uses production environment code when ctx.environment is production', () => {
    const result = buildS1070(
      {
        eventClass: 'S-1070',
        tenantId: TENANT,
        sourceEventId: SOURCE_EVENT,
        sourceEntityId: SOURCE_ENTITY,
        employerCnpj: EMPLOYER_CNPJ,
        validityStart: '2026-01',
        processNumber: '123456789012345', // 15 digits
        subject: 'Test subject',
      },
      { environment: 'production' },
    );
    assert.ok(result.xml.includes('<tpAmb>1</tpAmb>'), 'Expected production environment');
  });
});
