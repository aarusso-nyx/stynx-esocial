/**
 * Targeted branch coverage for xsd-validation.js uncovered error paths.
 *
 * The existing xsd-validation.test.mjs covers happy paths and security
 * rejections. This test covers:
 *   - validatePromotedTableXml with unsupported event class (throws XsdValidationError)
 *   - validatePromotedTableXml with namespace mismatch (invalid XML namespace)
 *   - validatePromotedTableXml with event-element mismatch
 *   - assertPromotedTableXmlValid for valid and invalid paths
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  XsdValidationError,
  XmlSecurityError,
  assertHardenedXml,
  assertPromotedTableXmlValid,
  buildTableEvent,
  validatePromotedTableXml,
} from '../../packages/domain/dist/index.js';

const tenantId = '00000000-0000-4000-8000-000000000601';
const environment = 'QUALIFICATION';
const now = new Date('2026-05-05T12:00:00.000Z');

const VALID_S1000_DTO = {
  eventClass: 'S-1000',
  tenantId,
  competence: '2026-01',
  sourceEntityId: '00000000-0000-4000-8000-000000000001',
  employer: { registrationNumber: '12345678000199' },
};

describe('assertHardenedXml — XML_ENTITY_FORBIDDEN branch', () => {
  it('throws XmlSecurityError with XML_ENTITY_FORBIDDEN when XML contains <!ENTITY', () => {
    assert.throws(
      () => assertHardenedXml('<!ENTITY foo "bar"><eSocial/>'),
      (e) => e instanceof XmlSecurityError && e.code === 'XML_ENTITY_FORBIDDEN',
    );
  });
});

describe('validatePromotedTableXml — error paths', () => {
  it('throws XsdValidationError for an unsupported event class', () => {
    assert.throws(
      () =>
        validatePromotedTableXml({
          eventClass: /** @type {any} */ ('S-9999'),
          xml: '<eSocial />',
          tenantId,
          environment,
          now,
        }),
      XsdValidationError,
    );
  });

  it('returns invalid result when XML has wrong namespace', () => {
    // Build valid XML then replace namespace with wrong value
    const built = buildTableEvent(VALID_S1000_DTO);
    const wrongNamespace = built.xml.replace(
      /xmlns="[^"]+"/u,
      'xmlns="http://wrong.namespace.example/"',
    );

    const result = validatePromotedTableXml({
      eventClass: 'S-1000',
      xml: wrongNamespace,
      tenantId,
      environment,
      now,
    });

    assert.equal(result.valid, false);
    assert.equal(result.issues[0].code, 'XSD_NAMESPACE_MISMATCH');
    assert.equal(result.status, 'validation_failed');
  });

  it('returns invalid result when XML has wrong event element', () => {
    // Build valid XML then rename the event element to cause a mismatch
    const built = buildTableEvent(VALID_S1000_DTO);
    const wrongElement = built.xml
      .replace(/<evtTabEstab\b/gu, '<evtWrong')
      .replace(/<\/evtTabEstab>/gu, '</evtWrong>');

    // Find the S-1005 event which has evtTabEstab
    const s1005Dto = {
      eventClass: 'S-1005',
      tenantId,
      competence: '2026-01',
      sourceEntityId: '00000000-0000-4000-8000-000000000005',
      establishment: {
        registrationNumber: '12345678000199',
        employerRegistrationNumber: '12345678000199',
      },
    };
    const s1005Built = buildTableEvent(s1005Dto);
    // Replace the event element to cause a mismatch on evtTabEstab
    const wrongEventElement = s1005Built.xml
      .replace(/<evtTabEstab\b/gu, '<evtWrongElement')
      .replace(/<\/evtTabEstab>/gu, '</evtWrongElement>');

    const result = validatePromotedTableXml({
      eventClass: 'S-1005',
      xml: wrongEventElement,
      tenantId,
      environment,
      now,
    });

    assert.equal(result.valid, false);
    assert.equal(result.issues[0].code, 'XSD_EVENT_ELEMENT_MISMATCH');
    assert.equal(result.status, 'validation_failed');
  });
});

describe('assertPromotedTableXmlValid — error paths', () => {
  it('does not throw when XML is valid', () => {
    const built = buildTableEvent(VALID_S1000_DTO);
    assert.doesNotThrow(() =>
      assertPromotedTableXmlValid({
        eventClass: 'S-1000',
        xml: built.xml,
        tenantId,
        environment,
        now,
      }),
    );
  });

  it('throws XsdValidationError when XML is invalid', () => {
    const built = buildTableEvent(VALID_S1000_DTO);
    const invalidXml = built.xml.replace(
      '<classTrib>85</classTrib>',
      '<classTrib>INVALID</classTrib>',
    );

    assert.throws(
      () =>
        assertPromotedTableXmlValid({
          eventClass: 'S-1000',
          xml: invalidXml,
          tenantId,
          environment,
          now,
        }),
      XsdValidationError,
    );
  });
});
