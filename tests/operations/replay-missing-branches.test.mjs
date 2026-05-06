/**
 * Targeted branch coverage for replay.js uncovered paths.
 *
 * The existing retry-replay-circuit.test.mjs covers:
 *   - listDlqMessages with tenantId + eventClass + classification filters
 *   - assertReplayCompatible eligible=false and schema_version mismatch
 *
 * This test covers the remaining assertReplayCompatible error paths:
 *   - no original_envelope
 *   - original_envelope.version mismatch
 *   - original_envelope.family !== 'request'
 *   - tenant/event_class mismatch
 *
 * And the remaining listDlqMessages branch:
 *   - eventClass filter returning false (line 17-18)
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  buildReplayRequestFromDlq,
  listDlqMessages,
} from '../../packages/domain/dist/index.js';

const NOW = new Date('2026-05-06T12:00:00.000Z');
const TENANT_ID = '00000000-0000-4000-8000-000000000101';

const ORIGINAL_ENVELOPE = {
  version: 'v1',
  family: 'request',
  'request-id': 'req-1',
  'correlation-id': 'corr-1',
  'idempotency-key': 'original-idempotency',
  created_at: NOW.toISOString(),
  tenant_id: TENANT_ID,
  environment: 'QUALIFICATION',
  event_class: 'S-1299',
  source: { source_event_id: 'evt-1' },
  kind: 'submit',
  payload: { eventClass: 'S-1299' },
  payload_hash: 'sha256:abc',
  attempt: 1,
  'max-attempts': 3,
  'reply-to': 'reply',
  'dead-letter-topic': 'dlq',
};

const BASE_DLQ = {
  version: 'v1',
  family: 'dlq',
  'request-id': 'req-1',
  'correlation-id': 'corr-1',
  'idempotency-key': 'original-idempotency',
  created_at: NOW.toISOString(),
  tenant_id: TENANT_ID,
  environment: 'QUALIFICATION',
  event_class: 'S-1299',
  source: { source_event_id: 'evt-1' },
  kind: 'submit',
  status: 'dlq',
  final_attempt: 3,
  dlq_reason: 'budget exhausted',
  failed_at: NOW.toISOString(),
  errors: [{ category: 'transport', code: 'T1', message: 'timeout' }],
  original_envelope: ORIGINAL_ENVELOPE,
};

describe('assertReplayCompatible — missing error paths', () => {
  it('throws when original_envelope is absent', () => {
    const dlq = { ...BASE_DLQ, original_envelope: undefined };
    assert.throws(
      () => buildReplayRequestFromDlq({ dlq, replayedBy: 'op', replayReason: 'test' }),
      /does not carry original_envelope/,
    );
  });

  it('throws when original_envelope.version is mismatched', () => {
    const dlq = {
      ...BASE_DLQ,
      original_envelope: { ...ORIGINAL_ENVELOPE, version: 'v0' },
    };
    assert.throws(
      () => buildReplayRequestFromDlq({ dlq, replayedBy: 'op', replayReason: 'test' }),
      /is incompatible with v1/,
    );
  });

  it('throws when original_envelope.family is not request', () => {
    const dlq = {
      ...BASE_DLQ,
      original_envelope: { ...ORIGINAL_ENVELOPE, family: 'response' },
    };
    assert.throws(
      () => buildReplayRequestFromDlq({ dlq, replayedBy: 'op', replayReason: 'test' }),
      /not a request envelope/,
    );
  });

  it('throws when tenant_id does not match original_envelope.tenant_id', () => {
    const dlq = {
      ...BASE_DLQ,
      tenant_id: 'different-tenant',
      original_envelope: ORIGINAL_ENVELOPE,
    };
    assert.throws(
      () => buildReplayRequestFromDlq({ dlq, replayedBy: 'op', replayReason: 'test' }),
      /tenant\/event class does not match/,
    );
  });
});

describe('listDlqMessages — eventClass filter branch', () => {
  const dlqA = { ...BASE_DLQ, event_class: 'S-1299' };
  const dlqB = { ...BASE_DLQ, event_class: 'S-2200', original_envelope: { ...ORIGINAL_ENVELOPE, event_class: 'S-2200' } };
  const messages = [dlqA, dlqB];

  it('filters by eventClass — returns only matching messages', () => {
    const result = listDlqMessages(messages, { eventClass: 'S-1299' });
    assert.equal(result.length, 1);
    assert.equal(result[0].event_class, 'S-1299');
  });

  it('filters by eventClass — excludes non-matching (covers return false branch)', () => {
    // eventClass filter returns false for S-2200 when filtering for S-5001
    const result = listDlqMessages(messages, { eventClass: 'S-5001' });
    assert.equal(result.length, 0);
  });

  it('returns all messages when no filters are applied', () => {
    const result = listDlqMessages(messages);
    assert.equal(result.length, 2);
  });
});
