/**
 * S-2190 golden test — Round 8 E1.
 *
 * Asserts that buildS2190() produces output byte-for-byte identical to the
 * committed golden file. Fails with a clear message if the golden is stale.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { buildS2190 } from '../../packages/domain/dist/index.js';

const root = new URL('../..', import.meta.url).pathname;

const GOLDEN_DTO = {
  eventClass: 'S-2190',
  tenantId: 'tenant-test-01',
  sourceEventId: 'src-prelim-001',
  employerCnpj: '12345678000195',
  cpf: '12345678901',
  birthDate: '1990-05-15',
  admissionDate: '2026-01-15',
  matricula: 'MAT-2190-001',
  categoryCode: '101',
  jobTitle: 'Analista de Sistemas',
};

test('S-2190 builder output matches golden XML byte-for-byte', () => {
  const built = buildS2190(GOLDEN_DTO);
  const goldenPath = join(root, 'docs/templates/golden/builders/s2190.golden.xml');
  const golden = readFileSync(goldenPath, 'utf8');

  assert.equal(
    built.xml,
    golden,
    `S-2190 builder output does not match ${goldenPath}.\n` +
      'If the builder was intentionally changed, regenerate the golden file:\n' +
      '  node -e "import(\'./packages/domain/dist/index.js\').then(({buildS2190})=>' +
      'process.stdout.write(buildS2190(' + JSON.stringify(GOLDEN_DTO) + ').xml))" ' +
      '> docs/templates/golden/builders/s2190.golden.xml',
  );
});

test('S-2190 builder metadata is correct', () => {
  const built = buildS2190(GOLDEN_DTO);
  assert.equal(built.metadata.eventCode, 'S-2190');
  assert.equal(built.metadata.xmlRoot, 'eSocial');
  assert.equal(built.metadata.eventElement, 'evtAdmPrelim');
  assert.equal(built.metadata.leiauteVersion, 'S-1.3');
  assert.equal(built.metadata.xsdBinding.endsWith('/evtAdmPrelim.xsd'), true);
  assert.deepEqual([...built.metadata.tableVersionDependencies], ['S-1000']);
  assert.equal(built.eventIds.length, 1);
  assert.match(built.xmlSha256, /^[a-f0-9]{64}$/u);
});

test('S-2190 builder rejects missing required fields', () => {
  const requiredFields = [
    'tenantId',
    'sourceEventId',
    'employerCnpj',
    'cpf',
    'birthDate',
    'admissionDate',
    'matricula',
    'categoryCode',
  ];
  for (const field of requiredFields) {
    const dto = { ...GOLDEN_DTO, [field]: '' };
    assert.throws(
      () => buildS2190(dto),
      /Invalid eSocial DTO fields/u,
      `Expected DtoValidationError for missing field: ${field}`,
    );
  }
});
