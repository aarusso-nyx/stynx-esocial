/**
 * S-1280 golden test — Round 8 E3.
 *
 * Asserts that buildS1280() produces output byte-for-byte identical to the
 * committed golden file. Fails with a clear message if the golden is stale.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { buildS1280 } from '../../packages/domain/dist/index.js';

const root = new URL('../..', import.meta.url).pathname;

const GOLDEN_DTO = {
  eventClass: 'S-1280',
  tenantId: 'tenant-test-01',
  sourceEventId: 'src-compl-001',
  employerCnpj: '12345678000195',
  competence: '2026-01',
};

test('S-1280 builder output matches golden XML byte-for-byte', () => {
  const built = buildS1280(GOLDEN_DTO);
  const goldenPath = join(root, 'docs/templates/golden/builders/s1280.golden.xml');
  const golden = readFileSync(goldenPath, 'utf8');

  assert.equal(
    built.xml,
    golden,
    `S-1280 builder output does not match ${goldenPath}.\n` +
      'If the builder was intentionally changed, regenerate the golden file:\n' +
      '  node -e "import(\'./packages/domain/dist/index.js\').then(({buildS1280})=>' +
      'process.stdout.write(buildS1280(' + JSON.stringify(GOLDEN_DTO) + ').xml))" ' +
      '> docs/templates/golden/builders/s1280.golden.xml',
  );
});

test('S-1280 builder metadata is correct', () => {
  const built = buildS1280(GOLDEN_DTO);
  assert.equal(built.metadata.eventCode, 'S-1280');
  assert.equal(built.metadata.xmlRoot, 'eSocial');
  assert.equal(built.metadata.eventElement, 'evtInfoComplPer');
  assert.equal(built.metadata.leiauteVersion, 'S-1.3');
  assert.equal(built.metadata.xsdBinding.endsWith('/evtInfoComplPer.xsd'), true);
  assert.deepEqual([...built.metadata.tableVersionDependencies], ['S-1000']);
  assert.equal(built.eventIds.length, 1);
  assert.match(built.xmlSha256, /^[a-f0-9]{64}$/u);
});

test('S-1280 builder rejects missing required fields', () => {
  const requiredFields = [
    'tenantId',
    'sourceEventId',
    'employerCnpj',
    'competence',
  ];
  for (const field of requiredFields) {
    const dto = { ...GOLDEN_DTO, [field]: '' };
    assert.throws(
      () => buildS1280(dto),
      /Invalid eSocial DTO fields/u,
      `Expected DtoValidationError for missing field: ${field}`,
    );
  }
});

test('S-1280 builder includes infoSubstPatr when provided', () => {
  const dto = {
    ...GOLDEN_DTO,
    substPatr: { indSubstPatr: '1', percRedContrib: 0 },
  };
  const built = buildS1280(dto);
  assert.match(built.xml, /<infoSubstPatr>/u);
  assert.match(built.xml, /<indSubstPatr>1<\/indSubstPatr>/u);
  assert.match(built.xml, /<percRedContrib>0\.00<\/percRedContrib>/u);
});

test('S-1280 builder includes infoAtivConcom when provided', () => {
  const dto = {
    ...GOLDEN_DTO,
    ativConcom: { fatorMes: 50.25, fator13: 25.50 },
  };
  const built = buildS1280(dto);
  assert.match(built.xml, /<infoAtivConcom>/u);
  assert.match(built.xml, /<fatorMes>50\.25<\/fatorMes>/u);
  assert.match(built.xml, /<fator13>25\.50<\/fator13>/u);
});

test('S-1280 builder includes infoPercTransf11096 when provided', () => {
  const dto = { ...GOLDEN_DTO, percTransf11096: '3' };
  const built = buildS1280(dto);
  assert.match(built.xml, /<infoPercTransf11096>/u);
  assert.match(built.xml, /<percTransf>3<\/percTransf>/u);
});

test('S-1280 builder includes infoSubstPatrOpPort entries when provided', () => {
  const dto = { ...GOLDEN_DTO, substPatrOpPort: ['LOT01', 'LOT02'] };
  const built = buildS1280(dto);
  assert.match(built.xml, /<infoSubstPatrOpPort>/u);
  assert.match(built.xml, /<codLotacao>LOT01<\/codLotacao>/u);
  assert.match(built.xml, /<codLotacao>LOT02<\/codLotacao>/u);
});
