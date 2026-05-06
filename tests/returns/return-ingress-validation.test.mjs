/**
 * Targeted branch coverage for validateReturnIngressEnvelope error paths.
 *
 * The return handler tests cover the happy path and SQS-level rejections.
 * This test covers every individual validation error branch to reach the
 * 90% branch threshold on return-processor.js.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { validateReturnIngressEnvelope } from '../../packages/domain/dist/index.js';

const VALID_RETURN_ENVELOPE = {
  version: 'v1',
  family: 'request',
  'request-id': 'req-1',
  'correlation-id': 'corr-1',
  'idempotency-key': 'idem-1',
  created_at: '2026-05-06T12:00:00.000Z',
  tenant_id: '00000000-0000-4000-8000-000000000101',
  environment: 'QUALIFICATION',
  event_class: 'S-1000',
  source: { source_event_id: 'evt-1' },
  kind: 'retorno',
  payload_hash: 'sha256:abc',
  attempt: 1,
  'max-attempts': 3,
  'reply-to': 'reply-queue',
  'dead-letter-topic': 'dlq-queue',
  payload: {
    eventRecordId: '00000000-0000-4000-8000-000000000001',
    batchId: '00000000-0000-4000-8000-000000000002',
    rawResponseXml: '<eSocial/>',
  },
};

describe('validateReturnIngressEnvelope — individual validation branches', () => {
  it('returns ok=true for a valid return envelope', () => {
    const result = validateReturnIngressEnvelope(VALID_RETURN_ENVELOPE, '{}');
    assert.equal(result.ok, true);
  });

  it('rejects non-object body', () => {
    const result = validateReturnIngressEnvelope('not-an-object', 'not-an-object');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_RETURN_NOT_OBJECT');
  });

  it('rejects unsupported version', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, version: 'v0' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_UNSUPPORTED_VERSION');
  });

  it('rejects non-request family', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, family: 'response' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_UNSUPPORTED_FAMILY');
  });

  it('rejects missing request-id', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, 'request-id': '' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_REQUEST_ID_REQUIRED');
  });

  it('rejects missing correlation-id', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, 'correlation-id': '' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_CORRELATION_ID_REQUIRED');
  });

  it('rejects missing idempotency-key', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, 'idempotency-key': '' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_IDEMPOTENCY_KEY_REQUIRED');
  });

  it('rejects invalid tenant_id (not a UUID)', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, tenant_id: 'not-uuid' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_TENANT_UUID_REQUIRED');
  });

  it('rejects invalid environment', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, environment: 'SANDBOX' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_ENVIRONMENT_INVALID');
  });

  it('rejects invalid event_class', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, event_class: 'S-9999' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_EVENT_CLASS_INVALID');
  });

  it('rejects non-retorno kind', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, kind: 'submit' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_RETURN_KIND_INVALID');
  });

  it('rejects missing source object', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, source: null }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_SOURCE_REQUIRED');
  });

  it('rejects negative attempt', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, attempt: -1 }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_ATTEMPT_INVALID');
  });

  it('rejects non-integer attempt', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, attempt: 1.5 }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_ATTEMPT_INVALID');
  });

  it('rejects max-attempts less than 1', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, 'max-attempts': 0 }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_MAX_ATTEMPTS_INVALID');
  });

  it('rejects missing reply-to', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, 'reply-to': '' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_TOPICS_REQUIRED');
  });

  it('rejects missing dead-letter-topic', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, 'dead-letter-topic': '' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_TOPICS_REQUIRED');
  });

  it('rejects missing payload_hash', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, payload_hash: '' }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_PAYLOAD_HASH_REQUIRED');
  });

  it('rejects non-object payload', () => {
    const result = validateReturnIngressEnvelope({ ...VALID_RETURN_ENVELOPE, payload: null }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_RETURN_PAYLOAD_REQUIRED');
  });

  it('rejects payload missing rawResponseXml/responseXml', () => {
    const result = validateReturnIngressEnvelope({
      ...VALID_RETURN_ENVELOPE,
      payload: { eventRecordId: '00000000-0000-4000-8000-000000000001', batchId: '00000000-0000-4000-8000-000000000002' },
    }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_RETURN_XML_REQUIRED');
  });

  it('rejects payload missing both eventRecordId/batchId and protocol/receipt', () => {
    const result = validateReturnIngressEnvelope({
      ...VALID_RETURN_ENVELOPE,
      payload: { rawResponseXml: '<eSocial/>' },
    }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_RETURN_ORIGIN_REQUIRED');
  });

  it('accepts envelope with protocolNumber as origin (no eventRecordId/batchId required)', () => {
    const result = validateReturnIngressEnvelope({
      ...VALID_RETURN_ENVELOPE,
      payload: { rawResponseXml: '<eSocial/>', protocolNumber: '1.1.202605.000001' },
    }, '{}');
    assert.equal(result.ok, true);
  });

  it('accepts envelope with receiptNumber as origin', () => {
    const result = validateReturnIngressEnvelope({
      ...VALID_RETURN_ENVELOPE,
      payload: { rawResponseXml: '<eSocial/>', receiptNumber: '1.1.202605.000001' },
    }, '{}');
    assert.equal(result.ok, true);
  });

  it('rejects payload with non-UUID eventRecordId when present', () => {
    const result = validateReturnIngressEnvelope({
      ...VALID_RETURN_ENVELOPE,
      payload: {
        rawResponseXml: '<eSocial/>',
        protocolNumber: '1.1.202605.000001',
        eventRecordId: 'not-a-uuid',
      },
    }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_RETURN_EVENT_RECORD_REQUIRED');
  });

  it('rejects payload with non-UUID batchId when present', () => {
    const result = validateReturnIngressEnvelope({
      ...VALID_RETURN_ENVELOPE,
      payload: {
        rawResponseXml: '<eSocial/>',
        protocolNumber: '1.1.202605.000001',
        batchId: 'not-a-uuid',
      },
    }, '{}');
    assert.equal(result.ok, false);
    assert.equal(result.error.code, 'ESOCIAL_RETURN_BATCH_REQUIRED');
  });
});
