/**
 * Branded type utility coverage tests.
 *
 * These functions live in @esocial/contracts and are used throughout the
 * submission pipeline to enforce type safety at runtime. This test ensures
 * that valid inputs are accepted, invalid inputs throw, and the check-digit
 * algorithms for CPF and CNPJ are correct.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  makeCnpj,
  makeCpf,
  makeCorrelationId,
  makeEventClass,
  makeIdempotencyKey,
  makeProtocolNumber,
  makeReceipt,
  makeTenantId,
  parseBrandedEnvelopeIds,
} from '../../packages/contracts/dist/branded.js';

// Valid test fixtures
const VALID_UUID = '00000000-0000-4000-8000-000000000101';
const VALID_CPF = '52998224725'; // real valid CPF check digits
const VALID_CNPJ = '11222333000181'; // real valid CNPJ check digits
const VALID_PROTOCOL = '1.8.202605.000000000000000001';
const VALID_RECEIPT = '1.8.000000000000000001';
const VALID_IDEM_KEY = 'esocial:v1:request:tenant-a:QUAL:S-1000:evt-1:';

describe('makeTenantId', () => {
  it('accepts a valid UUID', () => {
    const result = makeTenantId(VALID_UUID);
    assert.equal(result, VALID_UUID);
  });

  it('accepts a UUID with surrounding whitespace', () => {
    const result = makeTenantId(`  ${VALID_UUID}  `);
    assert.equal(result, VALID_UUID);
  });

  it('rejects a non-UUID string', () => {
    assert.throws(() => makeTenantId('not-a-uuid'), /tenantId must be a UUID/);
  });

  it('rejects an empty string', () => {
    assert.throws(() => makeTenantId(''), /tenantId must be a UUID/);
  });
});

describe('makeEventClass', () => {
  it('accepts a known event class', () => {
    assert.equal(makeEventClass('S-1000'), 'S-1000');
    assert.equal(makeEventClass('S-2200'), 'S-2200');
    assert.equal(makeEventClass('S-2190'), 'S-2190');
    assert.equal(makeEventClass('S-1280'), 'S-1280');
  });

  it('rejects an unknown event class', () => {
    assert.throws(() => makeEventClass('S-9999'), /Unsupported eSocial event class/);
    assert.throws(() => makeEventClass(''), /Unsupported eSocial event class/);
  });
});

describe('makeIdempotencyKey', () => {
  it('accepts a valid versioned key', () => {
    const result = makeIdempotencyKey(VALID_IDEM_KEY);
    assert.equal(result, VALID_IDEM_KEY);
  });

  it('accepts a key with URL-encoded characters', () => {
    const key = 'esocial:v1:request:tenant-a:QUAL:S-1200:evt:2026-04';
    assert.equal(makeIdempotencyKey(key), key);
  });

  it('rejects a key that does not start with esocial:v', () => {
    assert.throws(() => makeIdempotencyKey('invalid-key'), /idempotency key must be a versioned/);
  });

  it('rejects an empty key', () => {
    assert.throws(() => makeIdempotencyKey(''), /idempotency key must be a versioned/);
  });
});

describe('makeCorrelationId', () => {
  it('accepts a valid UUID', () => {
    assert.equal(makeCorrelationId(VALID_UUID), VALID_UUID);
  });

  it('rejects an invalid value', () => {
    assert.throws(() => makeCorrelationId('not-uuid'), /correlationId must be a UUID/);
  });
});

describe('makeProtocolNumber', () => {
  it('accepts a valid protocol number', () => {
    assert.equal(makeProtocolNumber(VALID_PROTOCOL), VALID_PROTOCOL);
  });

  it('rejects a malformed protocol number', () => {
    assert.throws(() => makeProtocolNumber('1.8.20260501'), /protocolNumber must match/);
    assert.throws(() => makeProtocolNumber(''), /protocolNumber must match/);
  });
});

describe('makeReceipt', () => {
  it('accepts a valid receipt', () => {
    assert.equal(makeReceipt(VALID_RECEIPT), VALID_RECEIPT);
  });

  it('rejects a malformed receipt', () => {
    assert.throws(() => makeReceipt('1.8.short'), /receipt must match/);
    assert.throws(() => makeReceipt(''), /receipt must match/);
  });
});

describe('makeCpf', () => {
  it('accepts a valid CPF with 11 digits', () => {
    assert.equal(makeCpf(VALID_CPF), VALID_CPF);
  });

  it('accepts a CPF with formatting (dots/dash stripped)', () => {
    const formatted = '529.982.247-25';
    assert.equal(makeCpf(formatted), VALID_CPF);
  });

  it('rejects a CPF with all-same digits', () => {
    assert.throws(() => makeCpf('11111111111'), /CPF must contain valid check digits/);
  });

  it('rejects a CPF with wrong check digits', () => {
    // Change last two digits to make it invalid
    assert.throws(() => makeCpf('52998224700'), /CPF must contain valid check digits/);
  });

  it('rejects a CPF with incorrect length', () => {
    assert.throws(() => makeCpf('123456789'), /CPF must contain valid check digits/);
  });
});

describe('makeCnpj', () => {
  it('accepts a valid CNPJ with 14 digits', () => {
    assert.equal(makeCnpj(VALID_CNPJ), VALID_CNPJ);
  });

  it('accepts a CNPJ with formatting stripped', () => {
    const formatted = '11.222.333/0001-81';
    assert.equal(makeCnpj(formatted), VALID_CNPJ);
  });

  it('rejects a CNPJ with all-same digits', () => {
    assert.throws(() => makeCnpj('11111111111111'), /CNPJ must contain valid check digits/);
  });

  it('rejects a CNPJ with wrong check digits', () => {
    assert.throws(() => makeCnpj('11222333000100'), /CNPJ must contain valid check digits/);
  });

  it('rejects a CNPJ with incorrect length', () => {
    assert.throws(() => makeCnpj('1122233300018'), /CNPJ must contain valid check digits/);
  });
});

describe('parseBrandedEnvelopeIds', () => {
  it('parses a valid envelope header', () => {
    const result = parseBrandedEnvelopeIds({
      tenant_id: VALID_UUID,
      event_class: 'S-1000',
      'idempotency-key': VALID_IDEM_KEY,
      'correlation-id': VALID_UUID,
    });
    assert.equal(result.tenantId, VALID_UUID);
    assert.equal(result.eventClass, 'S-1000');
    assert.equal(result.idempotencyKey, VALID_IDEM_KEY);
    assert.equal(result.correlationId, VALID_UUID);
  });

  it('throws on invalid tenant_id', () => {
    assert.throws(
      () =>
        parseBrandedEnvelopeIds({
          tenant_id: 'bad',
          event_class: 'S-1000',
          'idempotency-key': VALID_IDEM_KEY,
          'correlation-id': VALID_UUID,
        }),
      /tenantId must be a UUID/,
    );
  });

  it('throws on unknown event_class', () => {
    assert.throws(
      () =>
        parseBrandedEnvelopeIds({
          tenant_id: VALID_UUID,
          event_class: 'S-9999',
          'idempotency-key': VALID_IDEM_KEY,
          'correlation-id': VALID_UUID,
        }),
      /Unsupported eSocial event class/,
    );
  });
});
