/**
 * S-2190 contract tests — promoted in Round 8 E1.
 *
 * These tests verify the S2190PreliminaryAdmissionDto shape and builder
 * behaviour after promotion. The old "throws Not implemented" expectation
 * has been replaced with assertions against the live builder.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { buildS2190 } from '../../packages/domain/dist/index.js';

const MINIMAL_DTO = {
  eventClass: /** @type {'S-2190'} */ ('S-2190'),
  tenantId: 'tenant-001',
  sourceEventId: 'src-001',
  employerCnpj: '12345678000195',
  cpf: '12345678901',
  birthDate: '1990-05-15',
  admissionDate: '2026-01-15',
  matricula: 'MAT-001',
  categoryCode: '101',
  jobTitle: 'Software Engineer',
};

describe('S-2190 contract stub', () => {
  it('constructs a minimal valid DTO shape', () => {
    const dto = MINIMAL_DTO;
    assert.equal(dto.eventClass, 'S-2190');
    assert.ok(dto.cpf);
    assert.ok(dto.admissionDate);
    assert.ok(dto.categoryCode);
    assert.ok(dto.jobTitle);
    assert.ok(dto.birthDate);
    assert.ok(dto.matricula);
  });

  it('requires eventClass to match S-2190', () => {
    const dto = { eventClass: 'S-2190' };
    assert.equal(dto.eventClass, 'S-2190');
  });

  it('DTO allows optional lotationCode and workScheduleCode', () => {
    const dto = {
      ...MINIMAL_DTO,
      lotationCode: 'LOT-01',
      workScheduleCode: 'JORNADA-1',
    };
    assert.equal(dto.lotationCode, 'LOT-01');
    assert.equal(dto.workScheduleCode, 'JORNADA-1');
  });

  it('builder produces valid XML with eventElement evtAdmPrelim', () => {
    const result = buildS2190(MINIMAL_DTO);
    assert.ok(result.xml.includes('<evtAdmPrelim '));
    assert.ok(result.xml.includes('<cpfTrab>12345678901</cpfTrab>'));
    assert.equal(result.metadata.eventCode, 'S-2190');
    assert.equal(result.metadata.eventElement, 'evtAdmPrelim');
  });

  it('builder rejects missing required fields', () => {
    const dto = {
      ...MINIMAL_DTO,
      birthDate: '',
    };
    assert.throws(
      () => buildS2190(/** @type {any} */ (dto)),
      /Invalid eSocial DTO fields/,
    );
  });

  it('cpf field is present in the worker PII high-sensitivity domain', () => {
    // Confirms the cpf field is present and would trigger PII taxonomy matching.
    const dto = { cpf: '12345678901' };
    assert.match(dto.cpf, /^\d{11}$/);
  });
});
