/**
 * Targeted branch coverage for retorno handler.js error paths.
 *
 * The existing return-handler.test.mjs covers the happy path and
 * successful XML processing cases. This file covers:
 *   - malformed JSON → SyntaxError catch path + publishMalformedJson
 *   - invalid envelope → !validation.ok branch + publishMalformedToDlq
 *   - logStage error path (error argument present)
 *   - unexpected non-SyntaxError → batchItemFailures path
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createReturnHandler } from '../dist/handler.js';

const now = new Date('2026-05-06T12:00:00.000Z');

function sqsRecord(body, messageId = 'msg-1') {
  return { Records: [{ messageId, body }] };
}

const STUB_PUBLISHERS = {
  spool: { publish: async () => {} },
  audit: { publish: async () => {} },
  dlq: { publish: async () => {} },
};

function createHarness(options = {}) {
  const dlqPublished = [];
  const processor = {
    publishMalformedToDlq: async (validation) => {
      dlqPublished.push(validation);
      if (options.publishThrows) {
        throw new Error('publish failure');
      }
    },
    process: options.process ?? (async () => {
      throw new Error('process not expected');
    }),
  };
  const handler = createReturnHandler({
    processor,
    publishers: STUB_PUBLISHERS,
    now: () => now,
  });
  return { handler, dlqPublished };
}

describe('retorno handler — error and rejection paths', () => {
  it('routes malformed JSON to DLQ via publishMalformedJson', async () => {
    const { handler, dlqPublished } = createHarness();
    const response = await handler(sqsRecord('{invalid json'));

    assert.deepEqual(response.batchItemFailures, []);
    assert.equal(dlqPublished.length, 1);
    assert.equal(dlqPublished[0].ok, false);
    assert.equal(dlqPublished[0].error.code, 'ESOCIAL_MALFORMED_JSON');
  });

  it('adds to batchItemFailures when publishMalformedJson itself throws', async () => {
    const { handler } = createHarness({ publishThrows: true });
    const response = await handler(sqsRecord('{bad json'));

    assert.equal(response.batchItemFailures.length, 1);
    assert.equal(response.batchItemFailures[0].itemIdentifier, 'msg-1');
  });

  it('routes invalid envelope (bad version) to DLQ via publishMalformedToDlq', async () => {
    const { handler, dlqPublished } = createHarness();
    const invalidEnvelope = JSON.stringify({
      version: 'v99',
      family: 'request',
      'request-id': 'req-bad',
    });
    const response = await handler(sqsRecord(invalidEnvelope));

    assert.deepEqual(response.batchItemFailures, []);
    assert.equal(dlqPublished.length, 1);
    assert.equal(dlqPublished[0].ok, false);
  });

  it('adds to batchItemFailures for unexpected non-SyntaxError during process', async () => {
    const { handler } = createHarness({
      process: async () => { throw new TypeError('unexpected type error'); },
    });

    // Build a valid return envelope
    const validEnvelope = JSON.stringify({
      version: 'v1',
      family: 'request',
      'request-id': 'req-err',
      'correlation-id': 'corr-err',
      'idempotency-key': 'idem-err',
      created_at: now.toISOString(),
      tenant_id: '00000000-0000-4000-8000-000000000807',
      environment: 'QUALIFICATION',
      event_class: 'S-1299',
      source: { source_event_id: 'src-err' },
      kind: 'retorno',
      payload_hash: 'sha256:err',
      attempt: 1,
      'max-attempts': 3,
      'reply-to': 'reply',
      'dead-letter-topic': 'dlq',
      payload: {
        eventRecordId: '00000000-0000-4000-8000-000000000001',
        batchId: '00000000-0000-4000-8000-000000000002',
        previousStatus: 'sent',
        rawResponseXml: '<eSocial/>',
      },
    });

    const response = await handler(sqsRecord(validEnvelope, 'msg-err'));
    assert.equal(response.batchItemFailures.length, 1);
    assert.equal(response.batchItemFailures[0].itemIdentifier, 'msg-err');
  });
});
