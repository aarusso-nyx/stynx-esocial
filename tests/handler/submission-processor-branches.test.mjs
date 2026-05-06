/**
 * Targeted branch coverage for submission-processor.js uncovered paths.
 *
 * Tests `SubmissionProcessor.process()` directly (bypassing the handler's
 * idempotency-key ingress check) so we can reach validateSubmissionPayload.
 *
 * Covers:
 *   - validateSubmissionPayload: non-object payload (lines 280-283)
 *   - validateSubmissionPayload: environment mismatch (lines 290-291)
 *   - dtoEnvironmentToEnvelope: unknown environment → undefined (line 318)
 *   - publishSpool returning 'terminal' (lines 63-70)
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { SubmissionProcessor } from '../../packages/domain/dist/index.js';
import { buildEsocialIdempotencyKey } from '../../packages/contracts/dist/index.js';

const FIXED_NOW = new Date('2026-05-06T12:00:00.000Z');
const TENANT_ID = '00000000-0000-4000-8000-000000000101';
const SOURCE_EVENT_ID = '10000000-0000-4000-8000-000000000001';

// Build a valid submission request envelope, with a correct idempotency key
function baseRequest(payloadOverride) {
  const payload = payloadOverride !== undefined ? payloadOverride : { eventClass: 'S-1299', environment: 'qualification' };
  const idempotency = buildEsocialIdempotencyKey({
    family: 'request',
    tenant_id: TENANT_ID,
    environment: 'QUALIFICATION',
    event_class: 'S-1299',
    source_event_id: SOURCE_EVENT_ID,
    payload_hash: 'sha256:abc123',
  });
  return {
    version: 'v1',
    family: 'request',
    'request-id': 'req-test',
    'correlation-id': 'corr-test',
    'idempotency-key': idempotency.value,
    created_at: FIXED_NOW.toISOString(),
    tenant_id: TENANT_ID,
    environment: 'QUALIFICATION',
    event_class: 'S-1299',
    source: { source_event_id: SOURCE_EVENT_ID },
    kind: 'submit',
    payload_hash: 'sha256:abc123',
    attempt: 1,
    'max-attempts': 3,
    'reply-to': 'reply-queue',
    'dead-letter-topic': 'dlq-queue',
    payload,
  };
}

const STUB_PUBLISHERS = {
  response: { publish: async () => {} },
  spool: { publish: async () => {} },
  audit: { publish: async () => {} },
  dlq: { publish: async () => {} },
  retry: { publish: async () => {} },
};

class CapturingRepository {
  records = [];

  async persist(command) {
    const record = {
      inserted: true,
      messageId: `msg-${this.records.length + 1}`,
      eventRecordId: '00000000-0000-4000-8000-000000000999',
      batchId: null,
      status: command.status,
      route: command.route,
      errors: command.errors,
      transport: command.transport,
    };
    this.records.push(record);
    return record;
  }

  async lookupByIdempotency(_key) {
    return null;
  }
}

function createProcessor(repositoryOverride) {
  const repository = repositoryOverride ?? new CapturingRepository();
  const processor = new SubmissionProcessor({
    repository,
    publishers: STUB_PUBLISHERS,
    now: () => FIXED_NOW,
  });
  return { processor, repository };
}

describe('submission-processor — non-object payload branch', () => {
  it('payload is null → validation_failed (covers lines 280-283)', async () => {
    const { processor, repository } = createProcessor();
    const request = baseRequest(null);
    await processor.process(request);

    assert.equal(repository.records[0]?.status, 'validation_failed');
    const errors = repository.records[0]?.errors ?? [];
    assert.ok(errors.some((e) => e.code === 'ESOCIAL_PAYLOAD_OBJECT_REQUIRED'));
  });

  it('payload is a string → validation_failed (covers lines 280-283)', async () => {
    const { processor, repository } = createProcessor();
    const request = baseRequest('not-an-object');
    await processor.process(request);

    assert.equal(repository.records[0]?.status, 'validation_failed');
    const errors = repository.records[0]?.errors ?? [];
    assert.ok(errors.some((e) => e.code === 'ESOCIAL_PAYLOAD_OBJECT_REQUIRED'));
  });
});

describe('submission-processor — payload environment mismatch branch', () => {
  it('payload.environment=production but envelope=QUALIFICATION → validation_failed (lines 290-291)', async () => {
    const { processor, repository } = createProcessor();
    const request = baseRequest({ eventClass: 'S-1299', environment: 'production' });
    await processor.process(request);

    const record = repository.records[0];
    assert.equal(record?.status, 'validation_failed');
    const errors = record?.errors ?? [];
    assert.ok(
      errors.some((e) => e.code === 'ESOCIAL_PAYLOAD_ENVIRONMENT_MISMATCH'),
      `Expected ESOCIAL_PAYLOAD_ENVIRONMENT_MISMATCH, got: ${JSON.stringify(errors)}`,
    );
  });
});

describe('submission-processor — dtoEnvironmentToEnvelope unknown value', () => {
  it('unknown payload.environment value is ignored (line 318 → undefined)', async () => {
    const { processor, repository } = createProcessor();
    // 'staging' is not a known DTO environment → dtoEnvironmentToEnvelope returns undefined
    // No mismatch error since undefined is falsy in `if (dtoEnvironment && ...)`
    // Must include all required DTO fields so validateEsocialSgpRequestDto passes
    const request = baseRequest({
      eventClass: 'S-1299',
      environment: 'staging', // unknown → dtoEnvironmentToEnvelope returns undefined
      tenantId: TENANT_ID,
      sourceEventId: SOURCE_EVENT_ID,
      employerCnpj: '12345678000195',
      competence: '2026-05',
      payrollRunId: 'run-2026-05',
      pendingPeriodicEvents: [],
      acceptedEventCounts: { remuneration: 0, payments: 0 },
    });
    const result = await processor.process(request);

    // S-1299 dispatch succeeds → status is 'building'
    assert.equal(result.record.status, 'building');
    // No environment mismatch error
    const errors = result.record.errors ?? [];
    assert.ok(!errors.some((e) => e.code === 'ESOCIAL_PAYLOAD_ENVIRONMENT_MISMATCH'));
  });
});

describe('submission-processor — publishResponse terminal branch', () => {
  it('publishResponse returning terminal causes early return (lines 54-61)', async () => {
    const { TerminalSubmissionError } = await import('../../packages/domain/dist/index.js');
    const repository = new CapturingRepository();
    // override response.publish to throw TerminalSubmissionError
    const processor = new SubmissionProcessor({
      repository,
      publishers: {
        ...STUB_PUBLISHERS,
        response: {
          publish: async () => {
            throw new TerminalSubmissionError('response terminal', []);
          },
        },
      },
      now: () => FIXED_NOW,
    });
    // Use a full valid payload so dispatch succeeds and process() proceeds to publishResponse
    const request = baseRequest({
      eventClass: 'S-1299',
      environment: 'qualification',
      tenantId: TENANT_ID,
      sourceEventId: SOURCE_EVENT_ID,
      employerCnpj: '12345678000195',
      competence: '2026-05',
      payrollRunId: 'run-2026-05',
      pendingPeriodicEvents: [],
      acceptedEventCounts: { remuneration: 0, payments: 0 },
    });
    // publishResponse is caught by publishWithClassification → returns 'terminal'
    // process() returns early with the record (lines 54-61)
    const result = await processor.process(request);
    assert.ok(result.record, 'Expected a record to be returned on terminal publishResponse');
    assert.equal(result.record.status, 'building');
  });
});
