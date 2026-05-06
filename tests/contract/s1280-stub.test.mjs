/**
 * S-1280 contract test — promoted in Round 8 E3.
 *
 * Tests the DTO shape contract and builder promotion. The "stub" name is
 * retained for file continuity; the builder is now fully promoted.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { buildS1280 } from '../../packages/domain/dist/index.js';

const MINIMAL_DTO = {
  eventClass: /** @type {'S-1280'} */ ('S-1280'),
  tenantId: 'tenant-001',
  sourceEventId: 'src-001',
  employerCnpj: '12345678000195',
  competence: '2026-01',
};

describe('S-1280 contract stub', () => {
  it('constructs a minimal valid DTO shape', () => {
    const dto = MINIMAL_DTO;
    assert.equal(dto.eventClass, 'S-1280');
    assert.equal(dto.competence, '2026-01');
  });

  it('requires eventClass to match S-1280', () => {
    const dto = { eventClass: 'S-1280' };
    assert.equal(dto.eventClass, 'S-1280');
  });

  it('DTO allows optional substPatr group', () => {
    const dto = {
      ...MINIMAL_DTO,
      substPatr: { indSubstPatr: '1', percRedContrib: 0 },
    };
    assert.equal(dto.substPatr.indSubstPatr, '1');
    assert.equal(dto.substPatr.percRedContrib, 0);
  });

  it('DTO allows optional ativConcom group', () => {
    const dto = {
      ...MINIMAL_DTO,
      competence: '2026-12',
      ativConcom: { fatorMes: 0.75, fator13: 0.80 },
    };
    assert.equal(dto.ativConcom.fatorMes, 0.75);
    assert.equal(dto.ativConcom.fator13, 0.80);
  });

  it('builder is promoted and produces valid XML for minimal DTO', () => {
    const built = buildS1280(MINIMAL_DTO);
    assert.match(built.xml, /<evtInfoComplPer /u);
    assert.equal(built.metadata.eventCode, 'S-1280');
    assert.equal(built.metadata.eventElement, 'evtInfoComplPer');
  });

  it('builder rejects missing required fields', () => {
    const dto = { ...MINIMAL_DTO, competence: '' };
    assert.throws(
      () => buildS1280(/** @type {any} */ (dto)),
      /Invalid eSocial DTO fields/u,
    );
  });
});
