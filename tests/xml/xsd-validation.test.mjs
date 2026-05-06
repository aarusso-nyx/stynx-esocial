import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { generateKeyPairSync } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

import {
  InMemoryXsdValidationFailureSink,
  PROMOTED_TABLE_EVENT_CLASSES,
  XsdValidationError,
  buildS1280,
  buildS2190,
  buildTableEvent,
  signValidatedPromotedTableXml,
  validateAndCapturePromotedTableXml,
  validatePromotedTableXml,
} from '../../packages/domain/dist/index.js';

const root = new URL('../..', import.meta.url).pathname;

const now = new Date('2026-05-05T12:00:00.000Z');
const tenantId = '00000000-0000-4000-8000-000000000601';
const environment = 'QUALIFICATION';

test('promoted table XML validates against bound S-1.3 XSDs with unsigned pre-signing stub', () => {
  for (const eventClass of PROMOTED_TABLE_EVENT_CLASSES) {
    const built = buildTableEvent(tableDto(eventClass));
    const result = validatePromotedTableXml({
      eventClass,
      xml: built.xml,
      tenantId,
      environment,
      now,
    });

    assert.equal(result.valid, true, eventClass);
    assert.equal(result.status, 'building');
    assert.equal(result.eventClass, eventClass);
    assert.equal(result.issues.length, 0);
    assert.match(result.payloadHash, /^sha256:[a-f0-9]{64}$/u);
    assert.match(result.xsdPath, /^packages\/domain\/src\/xml\/xsd\/bundle\//u);
  }
});

test('XSD validation captures invalid node failures for persistence', async () => {
  const built = buildTableEvent(tableDto('S-1000'));
  const invalidXml = built.xml.replace(
    '<classTrib>85</classTrib>',
    '<classTrib>bad</classTrib>',
  );
  const sink = new InMemoryXsdValidationFailureSink();

  const result = await validateAndCapturePromotedTableXml(
    {
      eventClass: 'S-1000',
      xml: invalidXml,
      tenantId,
      batchId: '20000000-0000-4000-8000-000000000601',
      eventRecordId: '30000000-0000-4000-8000-000000000601',
      environment,
      now,
    },
    sink,
  );

  assert.equal(result.valid, false);
  assert.equal(result.status, 'validation_failed');
  assert.equal(result.statusUpdate.failure_category, 'xsd_validation');
  assert.equal(sink.failures.length > 0, true);
  assert.equal(sink.failures[0].tenantId, tenantId);
  assert.equal(sink.failures[0].eventClass, 'S-1000');
  assert.equal(sink.failures[0].severity, 'ERROR');
  assert.match(sink.failures[0].payloadHash, /^sha256:[a-f0-9]{64}$/u);
  assert.match(sink.failures[0].message, /classTrib|valid/u);
});

test('XXE and DTD payloads are rejected before XSD and signing', async () => {
  const sink = new InMemoryXsdValidationFailureSink();
  const xxe = '<!DOCTYPE eSocial [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><eSocial>&xxe;</eSocial>';
  const result = await validateAndCapturePromotedTableXml(
    {
      eventClass: 'S-1000',
      xml: xxe,
      tenantId,
      environment,
      now,
    },
    sink,
  );

  assert.equal(result.valid, false);
  assert.equal(result.statusUpdate.failure_category, 'xml_security');
  assert.equal(result.issues[0].code, 'XML_DTD_FORBIDDEN');
  assert.equal(sink.failures[0].xsdCode, 'XML_DTD_FORBIDDEN');

  assert.throws(
    () =>
      signValidatedPromotedTableXml({
        eventClass: 'S-1000',
        xml: xxe,
        certificate: localCertificate(),
        tenantId,
        environment,
        now,
      }),
    XsdValidationError,
  );
});

test('stylesheet, external identifier, and unresolved entity payloads are rejected before XSD', async () => {
  const cases = [
    [
      '<?xml-stylesheet type="text/xsl" href="file:///tmp/esocial.xsl"?><eSocial />',
      'XML_STYLESHEET_FORBIDDEN',
    ],
    [
      '<eSocial SYSTEM "file:///etc/passwd" />',
      'XML_EXTERNAL_IDENTIFIER_FORBIDDEN',
    ],
    [
      '<eSocial>&tenantSecret;</eSocial>',
      'XML_ENTITY_REFERENCE_FORBIDDEN',
    ],
  ];

  for (const [xml, code] of cases) {
    const sink = new InMemoryXsdValidationFailureSink();
    const result = await validateAndCapturePromotedTableXml(
      {
        eventClass: 'S-1000',
        xml,
        tenantId,
        environment,
        now,
      },
      sink,
    );

    assert.equal(result.valid, false, code);
    assert.equal(result.statusUpdate.failure_category, 'xml_security', code);
    assert.equal(result.issues[0].code, code);
    assert.equal(sink.failures[0].xsdCode, code);
  }
});

test('valid promoted table XML can be signed only after XSD validation', () => {
  for (const eventClass of PROMOTED_TABLE_EVENT_CLASSES) {
    const built = buildTableEvent(tableDto(eventClass));
    const signed = signValidatedPromotedTableXml({
      eventClass,
      xml: built.xml,
      certificate: localCertificate(),
      tenantId,
      environment,
      now,
    });

    assert.equal(signed.validation.valid, true, eventClass);
    assert.equal(signed.signed.requestXmlSha256, built.xmlSha256, eventClass);
    assert.match(signed.signed.signedBytes.toString('utf8'), /<ds:Signature\b/u, eventClass);
  }
});

function tableDto(eventClass) {
  const base = {
    eventClass,
    tenantId,
    competence: '2026-01',
    sourceEntityId: sourceEntityId(eventClass),
  };
  switch (eventClass) {
    case 'S-1000':
      return {
        ...base,
        employer: {
          registrationNumber: '12345678000199',
        },
      };
    case 'S-1005':
      return {
        ...base,
        establishment: {
          registrationNumber: '12345678000199',
          employerRegistrationNumber: '12345678000199',
        },
      };
    case 'S-1010':
      return {
        ...base,
        rubric: {
          code: 'BASE',
          description: 'Rubrica base',
          natureCode: '1000',
          type: 'earning',
          incidences: {
            codIncPisPasep: '11',
          },
          employerRegistrationNumber: '12345678000199',
        },
      };
    case 'S-1020':
      return {
        ...base,
        taxLotation: {
          code: 'LOT01',
          employerRegistrationNumber: '12345678000199',
          fpasCode: '582',
        },
      };
    case 'S-1050':
      return {
        ...base,
        workSchedule: {
          code: 'JORN01',
          description: 'Jornada padrao',
          dailyHours: '8.00',
          employerRegistrationNumber: '12345678000199',
        },
      };
    case 'S-1070':
      return {
        ...base,
        process: {
          processNumber: '12345678901234567',
          subject: 'Processo administrativo',
          employerRegistrationNumber: '12345678000199',
        },
      };
    default:
      throw new Error(`unhandled event class ${eventClass}`);
  }
}

function sourceEntityId(eventClass) {
  return {
    'S-1000': '00000000-0000-4000-8000-000000000001',
    'S-1005': '00000000-0000-4000-8000-000000000005',
    'S-1010': '00000000-0000-4000-8000-000000000010',
    'S-1020': '00000000-0000-4000-8000-000000000020',
    'S-1050': '00000000-0000-4000-8000-000000000050',
    'S-1070': '00000000-0000-4000-8000-000000000070',
  }[eventClass];
}

function localCertificate() {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
  });
  return {
    reference: {
      tenantId,
      environment,
      label: 'phase6-local',
      secretRef: 'local-test://phase6-cert',
      version: 'local-v1',
    },
    privateKeyPem: privateKey.export({
      type: 'pkcs8',
      format: 'pem',
    }),
    publicKeyPem: publicKey.export({
      type: 'spki',
      format: 'pem',
    }),
    validFrom: '2026-01-01T00:00:00.000Z',
    validUntil: '2027-01-01T00:00:00.000Z',
  };
}

// ──────────────────────────────────────────────────────────────────────────────
// S-2190 XSD validation — Round 8 E1
// ──────────────────────────────────────────────────────────────────────────────

const S2190_GOLDEN_DTO = {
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

const SIGNATURE_STUB = [
  '<ds:Signature xmlns:ds="http://www.w3.org/2000/09/xmldsig#">',
  '<ds:SignedInfo>',
  '<ds:CanonicalizationMethod Algorithm="http://www.w3.org/TR/2001/REC-xml-c14n-20010315"/>',
  '<ds:SignatureMethod Algorithm="http://www.w3.org/2001/04/xmldsig-more#rsa-sha256"/>',
  '<ds:Reference URI="#ID0000000000000000000000000000000000">',
  '<ds:Transforms>',
  '<ds:Transform Algorithm="http://www.w3.org/2000/09/xmldsig#enveloped-signature"/>',
  '<ds:Transform Algorithm="http://www.w3.org/TR/2001/REC-xml-c14n-20010315"/>',
  '</ds:Transforms>',
  '<ds:DigestMethod Algorithm="http://www.w3.org/2001/04/xmlenc#sha256"/>',
  '<ds:DigestValue>AA==</ds:DigestValue>',
  '</ds:Reference>',
  '</ds:SignedInfo>',
  '<ds:SignatureValue>AA==</ds:SignatureValue>',
  '<ds:KeyInfo>',
  '<ds:X509Data>',
  '<ds:X509Certificate>AA==</ds:X509Certificate>',
  '</ds:X509Data>',
  '</ds:KeyInfo>',
  '</ds:Signature>',
].join('');

function withSignatureStub(xml) {
  if (/<(?:\w+:)?Signature\b/u.test(xml)) return xml;
  return xml.replace(/<\/eSocial>\s*$/u, `${SIGNATURE_STUB}</eSocial>\n`);
}

test('S-2190 builder output validates against evtAdmPrelim.xsd with no schema violations', () => {
  const built = buildS2190(S2190_GOLDEN_DTO);
  const xsdPath = resolve(root, 'packages/domain/src/xml/xsd/bundle/evtAdmPrelim.xsd');
  const candidate = withSignatureStub(built.xml);

  const xmllint = spawnSync(
    'xmllint',
    ['--noout', '--nonet', '--schema', xsdPath, '-'],
    {
      encoding: 'utf8',
      input: candidate,
      stdio: ['pipe', 'pipe', 'pipe'],
    },
  );

  assert.equal(
    xmllint.status,
    0,
    `S-2190 XSD validation failed:\n${xmllint.stderr}`,
  );
});

// ──────────────────────────────────────────────────────────────────────────────
// S-1280 XSD validation — Round 8 E3
// ──────────────────────────────────────────────────────────────────────────────

const S1280_GOLDEN_DTO = {
  eventClass: 'S-1280',
  tenantId: 'tenant-test-01',
  sourceEventId: 'src-compl-001',
  employerCnpj: '12345678000195',
  competence: '2026-01',
};

test('S-1280 builder output validates against evtInfoComplPer.xsd with no schema violations', () => {
  const built = buildS1280(S1280_GOLDEN_DTO);
  const xsdPath = resolve(root, 'packages/domain/src/xml/xsd/bundle/evtInfoComplPer.xsd');
  const candidate = withSignatureStub(built.xml);

  const xmllint = spawnSync(
    'xmllint',
    ['--noout', '--nonet', '--schema', xsdPath, '-'],
    {
      encoding: 'utf8',
      input: candidate,
      stdio: ['pipe', 'pipe', 'pipe'],
    },
  );

  assert.equal(
    xmllint.status,
    0,
    `S-1280 XSD validation failed:\n${xmllint.stderr}`,
  );
});
