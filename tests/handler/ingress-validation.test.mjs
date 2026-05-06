/**
 * Targeted branch coverage for validateIngressEnvelope error paths.
 *
 * The handler tests exercise the happy path and a few rejection paths.
 * This test covers every individual validation error branch to reach 90%
 * on submission-processor.js.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { validateIngressEnvelope } from '../../packages/domain/dist/index.js';

const VALID_ENVELOPE = {
  version: 'v1',
  family: 'request',
  'request-id': 'req-1',
  'correlation-id': 'corr-1',
  'idempotency-key': 'esocial:v1:request:tenant-a:QUAL:S-1000:evt-1:',
  tenant_id: '00000000-0000-4000-8000-000000000101',
  environment: 'QUALIFICATION',
  event_class: 'S-1000',
  kind: 'submit',
  source: { source_event_id: 'evt-1' },
  attempt: 1,
  'max-attempts': 3,
  'reply-to': 'reply-queue',
  'dead-letter-topic': 'dlq-queue',
  payload_hash: 'sha256:abc123',
  payload: { eventClass: 'S-1000' },
  created_at: '2026-05-06T12:00:00.000Z',
};

describe('validateIngressEnvelope — individual validation branches', () => {
  it('returns ok=true for a valid envelope', () => {
    const result = validateIngressEnvelope(VALID_ENVELOPE, '{}');
    assert.equal(result.ok, true);
  });

  it('rejects non-object body', () => {
    const result = validateIngressEnvelope('not-an-object', 'not-an-object');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_REQUEST_NOT_OBJECT');
  });

  it('rejects unsupported version', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, version: 'v0' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_UNSUPPORTED_VERSION');
  });

  it('rejects non-request family', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, family: 'response' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_UNSUPPORTED_FAMILY');
  });

  it('rejects missing request-id', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, 'request-id': '' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_REQUEST_ID_REQUIRED');
  });

  it('rejects missing correlation-id', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, 'correlation-id': '' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_CORRELATION_ID_REQUIRED');
  });

  it('rejects missing idempotency-key', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, 'idempotency-key': '' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_IDEMPOTENCY_KEY_REQUIRED');
  });

  it('rejects invalid tenant_id (not a UUID)', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, tenant_id: 'not-uuid' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_TENANT_UUID_REQUIRED');
  });

  it('rejects invalid environment', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, environment: 'SANDBOX' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_ENVIRONMENT_INVALID');
  });

  it('rejects invalid event_class', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, event_class: 'S-9999' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_EVENT_CLASS_INVALID');
  });

  it('rejects invalid kind', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, kind: 'unknown' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_KIND_INVALID');
  });

  it('rejects missing source object', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, source: null }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_SOURCE_REQUIRED');
  });

  it('rejects negative attempt', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, attempt: -1 }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_ATTEMPT_INVALID');
  });

  it('rejects non-integer attempt', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, attempt: 1.5 }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_ATTEMPT_INVALID');
  });

  it('rejects max-attempts less than 1', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, 'max-attempts': 0 }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_MAX_ATTEMPTS_INVALID');
  });

  it('rejects missing reply-to', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, 'reply-to': '' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_TOPICS_REQUIRED');
  });

  it('rejects missing dead-letter-topic', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, 'dead-letter-topic': '' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_TOPICS_REQUIRED');
  });

  it('rejects missing payload_hash', () => {
    const result = validateIngressEnvelope({ ...VALID_ENVELOPE, payload_hash: '' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_PAYLOAD_HASH_REQUIRED');
  });
});
