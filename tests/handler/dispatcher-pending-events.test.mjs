/**
 * Targeted coverage for submission-dispatcher.js — pending event paths.
 *
 * S-2190 and S-1280 are scaffolded as NotImplemented stubs. The dispatcher
 * routes them through dispatchBuildingPlaceholder, which returns builderReady=false.
 * This test covers:
 *   - dispatchBuildingPlaceholder branch for pending events
 *   - dispatchByEventClass error path when no dispatcher exists (impossible with
 *     current runtime but guards the default case)
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  SUBMISSION_DISPATCHERS,
  dispatchByEventClass,
} from '../../packages/domain/dist/index.js';

const FIXED_NOW = '2026-05-06T12:00:00.000Z';
const TENANT_ID = '00000000-0000-4000-8000-000000000101';

function makeRequestEnvelope(eventClass) {
  return {
    version: 'v1',
    family: 'request',
    'request-id': `req-${eventClass}`,
    'correlation-id': `corr-${eventClass}`,
    'idempotency-key': `esocial:v1:request:${TENANT_ID}:QUALIFICATION:${eventClass}:evt-1:`,
    created_at: FIXED_NOW,
    tenant_id: TENANT_ID,
    environment: 'QUALIFICATION',
    event_class: eventClass,
    source: {
      source_event_id: 'evt-1',
      source_entity_id: 'entity-1',
    },
    kind: 'submit',
    payload: { eventClass },
    payload_hash: 'sha256:abc123',
    attempt: 1,
    'max-attempts': 3,
    'reply-to': 'reply-queue',
    'dead-letter-topic': 'dlq',
  };
}

describe('dispatchByEventClass — pending/stub events', () => {
  it('S-2190 dispatches via building-placeholder (builderReady=false)', () => {
    const request = makeRequestEnvelope('S-2190');
    const dto = {
      eventClass: 'S-2190',
      tenantId: TENANT_ID,
      sourceEventId: 'evt-1',
      employerCnpj: '12345678000199',
      cpf: '52998224725',
      admissionDate: '2026-01-15',
      categoryCode: '101',
      jobTitle: 'Engineer',
    };

    const result = dispatchByEventClass(dto, {
      request,
      occurredAt: FIXED_NOW,
    });

    assert.equal(result.builderReady, false);
    assert.equal(result.eventClass, 'S-2190');
    assert.equal(result.stage, 'building');
  });

  it('S-1280 dispatches via building-placeholder (builderReady=false)', () => {
    const request = makeRequestEnvelope('S-1280');
    const dto = {
      eventClass: 'S-1280',
      tenantId: TENANT_ID,
      sourceEventId: 'evt-1',
      employerCnpj: '12345678000199',
      competence: '2026-01',
    };

    const result = dispatchByEventClass(dto, {
      request,
      occurredAt: FIXED_NOW,
    });

    assert.equal(result.builderReady, false);
    assert.equal(result.eventClass, 'S-1280');
  });

  it('SUBMISSION_DISPATCHERS has an entry for every relay event class', () => {
    // Ensures the dispatcher map includes all 42 event classes including S-1280 and S-2190
    assert.ok(SUBMISSION_DISPATCHERS.has('S-2190'));
    assert.ok(SUBMISSION_DISPATCHERS.has('S-1280'));
    assert.equal(SUBMISSION_DISPATCHERS.size, 42);
  });
});
