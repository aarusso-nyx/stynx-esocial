/**
 * Targeted branch coverage for periodic builder files (s1202, s1207, s1210, s1298)
 * with uncovered production environment branches.
 *
 * Also covers:
 *   - worker-adapter.js S-2306 'workplace' kind (lines 275-277 fallback branch)
 *   - worker-adapter.js tsvComplement 'council-member' branch (lines 356-359)
 *   - s2200/builder.js commission contractType and non-maria name branches
 *   - submission-router.js throw path for unknown event class (lines 32-33)
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  buildS1202,
  buildS1207,
  buildS1210,
  buildS1298,
  buildS2200,
  buildS2300,
  buildS2306,
  routeSubmissionEventClass,
} from '../../packages/domain/dist/index.js';

const TENANT = '00000000-0000-0000-0000-000000000100';
const SOURCE_EVENT = 'src-periodic-branch';
const EMPLOYER_CNPJ = '12345678000199';

// ---------------------------------------------------------------------------
// s1202 production environment
// ---------------------------------------------------------------------------
describe('s1202/builder.js — production environment', () => {
  it('uses production environment code when ctx.environment is production', () => {
    const result = buildS1202(
      {
        eventClass: 'S-1202',
        tenantId: TENANT,
        sourceEventId: SOURCE_EVENT,
        employerCnpj: EMPLOYER_CNPJ,
        competence: '2026-01',
        payrollRunId: 'run-prod-1202',
        payrollRunStatus: 'GENERATED',
        workers: [
          {
            employeeId: 'emp-1',
            registration: 'REG-001',
            cpf: '11122233344',
            categoryCode: '301',
            rubrics: [
              {
                rubricCode: 'BASIC',
                kind: 'EARNING',
                amount: '5000.00',
              },
            ],
          },
        ],
      },
      { environment: 'production' },
    );
    assert.ok(result.xml.includes('<tpAmb>1</tpAmb>'), 'Expected production environment code');
  });
});

// ---------------------------------------------------------------------------
// s1207 production environment
// ---------------------------------------------------------------------------
describe('s1207/builder.js — production environment', () => {
  it('uses production environment code when ctx.environment is production', () => {
    const result = buildS1207(
      {
        eventClass: 'S-1207',
        tenantId: TENANT,
        sourceEventId: SOURCE_EVENT,
        employerCnpj: EMPLOYER_CNPJ,
        competence: '2026-05',
        payrollRunId: 'run-prod-1207',
        payrollRunStatus: 'GENERATED',
        benefits: [
          {
            employeeId: 'emp-1',
            beneficiaryCpf: '11144477735',
            benefitSourceKind: 'RETIREMENT',
            benefitSourceId: 'benefit-src-1',
            benefitNumber: 'RET0001',
            activeBenefitCount: 1,
            rubrics: [
              {
                rubricCode: 'PROV',
                kind: 'EARNING',
                amount: '5200.00',
              },
            ],
          },
        ],
      },
      { environment: 'production' },
    );
    assert.ok(result.xml.includes('<tpAmb>1</tpAmb>'), 'Expected production environment code');
  });
});

// ---------------------------------------------------------------------------
// s1210 production environment
// ---------------------------------------------------------------------------
describe('s1210/builder.js — production environment', () => {
  it('uses production environment code when ctx.environment is production', () => {
    const result = buildS1210(
      {
        eventClass: 'S-1210',
        tenantId: TENANT,
        sourceEventId: SOURCE_EVENT,
        employerCnpj: EMPLOYER_CNPJ,
        competence: '2026-01',
        paymentBatchId: 'batch-prod-1',
        paymentBatchStatus: 'PAID',
        confirmedTotal: '1000.00',
        payments: [
          {
            employeeId: 'emp-1',
            cpf: '11122233344',
            amount: '1000.00',
            paymentDate: '2026-01-25',
            receiptReference: '1.1.0000000000000001200',
          },
        ],
      },
      { environment: 'production' },
    );
    assert.ok(result.xml.includes('<tpAmb>1</tpAmb>'), 'Expected production environment code');
  });
});

// ---------------------------------------------------------------------------
// s1298 production environment
// ---------------------------------------------------------------------------
describe('s1298/builder.js — production environment', () => {
  it('uses production environment code when ctx.environment is production', () => {
    const result = buildS1298(
      {
        eventClass: 'S-1298',
        tenantId: TENANT,
        sourceEventId: SOURCE_EVENT,
        employerCnpj: EMPLOYER_CNPJ,
        competence: '2026-01',
        acceptedClosureReceipt: '1.1.0000000000000001299',
        acceptedClosureAt: '2026-05-02T12:30:00.000Z',
      },
      { environment: 'production' },
    );
    assert.ok(result.xml.includes('<tpAmb>1</tpAmb>'), 'Expected production environment code');
  });
});

// ---------------------------------------------------------------------------
// s2200/builder.js — uncovered branch variants
// The golden fixture uses "Maria Silva" (female, no commission).
// These tests cover the other branches.
// ---------------------------------------------------------------------------
describe('s2200/builder.js — uncovered branch variants', () => {
  const baseDto = {
    eventClass: 'S-2200',
    tenantId: TENANT,
    sourceEventId: SOURCE_EVENT,
    employerCnpj: EMPLOYER_CNPJ,
    employeeId: '00000000-0000-4000-8000-000000002200',
    cpf: '11122233344',
    name: 'Maria Silva',
    birthDate: '1990-01-02',
    admissionDate: '2026-01-10',
    registration: 'MAT-2200',
    categoryCode: '301',
    contractType: 'statutory',
    jobCode: 'Analista Municipal',
  };

  it('uses sexo=M for non-maria names', () => {
    const result = buildS2200({ ...baseDto, name: 'João Silva' });
    assert.ok(result.xml.includes('<sexo>M</sexo>'), 'Expected male sex code for non-Maria name');
  });

  it('uses tpProv=2 for commission contractType', () => {
    const result = buildS2200({ ...baseDto, contractType: 'commission-based' });
    assert.ok(result.xml.includes('<tpProv>2</tpProv>'), 'Expected provision type 2 for commission');
  });

  it('renders dependents with cpf and depIRRF S/N pattern', () => {
    const result = buildS2200({
      ...baseDto,
      dependents: [
        {
          sourceDependentId: 'dep-1',
          cpf: '22233344405',
          name: 'Ana Silva',
          birthDate: '2015-02-03',
          relationshipCode: '03',
        },
        {
          sourceDependentId: 'dep-2',
          // no CPF → cpfXml empty branch
          name: 'Bruno Silva',
          birthDate: '2018-06-07',
          relationshipCode: '03',
        },
      ],
    });
    assert.ok(result.xml.includes('<cpfDep>'), 'Expected cpfDep element for first dependent');
    assert.ok(result.xml.includes('<depIRRF>S</depIRRF>'), 'Expected first dependent IRRF=S');
    assert.ok(result.xml.includes('<depIRRF>N</depIRRF>'), 'Expected second dependent IRRF=N');
  });
});

// ---------------------------------------------------------------------------
// worker-adapter.js — S-2306 'workplace' kind (uncovered branch lines 275-277)
// ---------------------------------------------------------------------------
describe('worker-adapter.js — S-2306 workplace kind', () => {
  it('builds S-2306 with workplace kind (fallback branch in nested ternary)', () => {
    const result = buildS2306({
      eventClass: 'S-2306',
      tenantId: TENANT,
      sourceEventId: SOURCE_EVENT,
      employerCnpj: EMPLOYER_CNPJ,
      kind: 'workplace',
      contractId: 'tsv-contract-workplace',
      cpf: '12345678901',
      registration: 'TSV-WP-1',
      changeDate: '2026-05-15',
      workplaceRegistrationNumber: '12345678000199',
    });
    assert.ok(result.xml.includes('<localTrabGeral>'), 'Expected localTrabGeral element for workplace kind');
    assert.ok(result.xml.includes('evtTSVAltContr'), 'Expected correct XML root element');
  });
});

// ---------------------------------------------------------------------------
// worker-adapter.js — tsvComplement 'council-member' kind (lines 356-359)
// The golden fixture uses 'intern'. This covers 'council-member'.
// ---------------------------------------------------------------------------
describe('worker-adapter.js — S-2300 council-member kind', () => {
  it('builds S-2300 with council-member kind (tsvComplement council-member branch)', () => {
    const result = buildS2300({
      eventClass: 'S-2300',
      tenantId: TENANT,
      sourceEventId: SOURCE_EVENT,
      employerCnpj: EMPLOYER_CNPJ,
      kind: 'council-member',
      workerId: 'tsv-worker-council',
      cpf: '12345678901',
      name: 'TSV Council Worker',
      birthDate: '1970-01-01',
      registration: 'TSV-C-1',
      categoryCode: '722',
      startDate: '2026-05-01',
      role: 'Conselheiro Municipal',
      salaryAmount: 3000,
    });
    assert.ok(result.xml.includes('infoTrabCedido'), 'Expected infoTrabCedido element for council-member');
    assert.ok(result.xml.includes('<sexo>M</sexo>'), 'Expected male sex for council-member');
  });
});

// ---------------------------------------------------------------------------
// submission-router.js — throw path for unknown event class (lines 32-33)
// ---------------------------------------------------------------------------
describe('submission-router.js — throw path for unknown event class', () => {
  it('throws when event class has no route', () => {
    assert.throws(
      () => routeSubmissionEventClass('S-9999'),
      (err) => err instanceof Error && err.message.includes('S-9999'),
    );
  });
});
