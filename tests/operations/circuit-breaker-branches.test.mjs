/**
 * Targeted branch coverage for circuit-breaker.ts uncovered paths.
 *
 * The existing retry-replay-circuit.test.mjs covers OPEN/CLOSED transitions
 * well but misses these branches:
 *   - decideCircuitBreakerState with HALF_OPEN snapshot
 *   - decideCircuitBreakerState with no snapshot (CLOSED default)
 *   - decideCircuitBreakerState with OPEN and no openedAt (fallback now.getTime)
 *   - recordCircuitBreakerOutcome success in HALF_OPEN where threshold not yet met
 *   - recordCircuitBreakerOutcomeWithAudit no-state-change path (no audit emitted)
 *   - defaultTransitionReason for OPEN->HALF_OPEN and HALF_OPEN->OPEN
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  decideCircuitBreakerState,
  recordCircuitBreakerOutcome,
  recordCircuitBreakerOutcomeWithAudit,
} from '../../packages/domain/dist/operations/circuit-breaker.js';

const BASE_SNAPSHOT = {
  tenantId: 'tenant-1',
  environment: 'QUALIFICATION',
  endpointName: 'enviar-lote',
  endpointUrl: 'https://soap.example.test/enviar',
  state: 'CLOSED',
  failureCount: 0,
  successCount: 0,
};

const NOW = new Date('2026-05-06T12:00:00.000Z');

describe('decideCircuitBreakerState — missing branches', () => {
  it('allows with CLOSED default when no snapshot is provided', () => {
    const result = decideCircuitBreakerState({ snapshot: undefined, now: NOW });
    assert.equal(result.action, 'allow');
    assert.equal(result.state, 'CLOSED');
    assert.match(result.reason, /Circuit is closed/);
  });

  it('allows and returns HALF_OPEN state when snapshot.state is HALF_OPEN', () => {
    const snapshot = { ...BASE_SNAPSHOT, state: 'HALF_OPEN', halfOpenedAt: NOW.toISOString() };
    const result = decideCircuitBreakerState({ snapshot, now: NOW });
    assert.equal(result.action, 'allow');
    assert.equal(result.state, 'HALF_OPEN');
    assert.match(result.reason, /half-open/);
  });

  it('falls back to now when OPEN snapshot has no openedAt', () => {
    // Without openedAt, the elapsed time is ~0ms, well within cooldown -> defer
    const snapshot = { ...BASE_SNAPSHOT, state: 'OPEN', failureCount: 3 };
    const result = decideCircuitBreakerState({
      snapshot,
      now: NOW,
      policy: { openCooldownMs: 60_000 },
    });
    // Since openedAt defaults to now, nextCheckAt == now + 60_000ms, which is in the future
    assert.equal(result.action, 'defer');
    assert.equal(result.state, 'OPEN');
  });
});

describe('recordCircuitBreakerOutcome — missing branches', () => {
  it('stays HALF_OPEN on success when threshold > 1 and count not yet met', () => {
    const snapshot = {
      ...BASE_SNAPSHOT,
      state: 'HALF_OPEN',
      failureCount: 0,
      successCount: 0,
      halfOpenedAt: NOW.toISOString(),
    };
    // halfOpenSuccessThreshold = 2, only 1 success so far
    const result = recordCircuitBreakerOutcome({
      snapshot,
      outcome: 'success',
      now: NOW,
      policy: { halfOpenSuccessThreshold: 2 },
    });
    assert.equal(result.state, 'HALF_OPEN');
    assert.equal(result.successCount, 1);
    // openedAt should be preserved when staying HALF_OPEN
    assert.equal(result.openedAt, snapshot.openedAt);
  });

  it('closes on success in CLOSED state (non-HALF_OPEN)', () => {
    // When state is CLOSED and outcome is success, successCount = 1, shouldClose = true
    const snapshot = { ...BASE_SNAPSHOT, state: 'CLOSED', successCount: 5 };
    const result = recordCircuitBreakerOutcome({ snapshot, outcome: 'success', now: NOW });
    assert.equal(result.state, 'CLOSED');
    assert.equal(result.successCount, 1); // reset to 1, not 5+1
  });

  it('keeps CLOSED on failure below threshold', () => {
    const snapshot = { ...BASE_SNAPSHOT, state: 'CLOSED', failureCount: 1 };
    const result = recordCircuitBreakerOutcome({ snapshot, outcome: 'failure', now: NOW });
    assert.equal(result.state, 'CLOSED');
    assert.equal(result.failureCount, 2);
  });

  it('opens immediately on HALF_OPEN failure', () => {
    const snapshot = {
      ...BASE_SNAPSHOT,
      state: 'HALF_OPEN',
      failureCount: 0,
      halfOpenedAt: NOW.toISOString(),
    };
    const result = recordCircuitBreakerOutcome({ snapshot, outcome: 'failure', now: NOW });
    assert.equal(result.state, 'OPEN');
    assert.equal(result.failureCount, 1);
  });
});

describe('recordCircuitBreakerOutcomeWithAudit — no-state-change path', () => {
  it('emits no audit when state does not change', () => {
    // CLOSED -> success -> CLOSED: same state, no audit
    const snapshot = { ...BASE_SNAPSHOT, state: 'CLOSED', successCount: 0 };
    const result = recordCircuitBreakerOutcomeWithAudit({
      snapshot,
      outcome: 'success',
      now: NOW,
    });
    assert.equal(result.snapshot.state, 'CLOSED');
    assert.equal(result.audit, undefined);
  });

  it('emits audit when state changes from HALF_OPEN to OPEN', () => {
    const snapshot = {
      ...BASE_SNAPSHOT,
      state: 'HALF_OPEN',
      failureCount: 0,
      halfOpenedAt: NOW.toISOString(),
    };
    const result = recordCircuitBreakerOutcomeWithAudit({
      snapshot,
      outcome: 'failure',
      now: NOW,
      reason: 'half-open probe failed explicitly',
    });
    assert.equal(result.snapshot.state, 'OPEN');
    assert.ok(result.audit);
    assert.equal(result.audit.fromState, 'HALF_OPEN');
    assert.equal(result.audit.toState, 'OPEN');
    assert.equal(result.audit.reason, 'half-open probe failed explicitly');
  });

  it('uses default reason when reason is omitted for CLOSED->OPEN', () => {
    const snapshot = { ...BASE_SNAPSHOT, state: 'CLOSED', failureCount: 2 };
    const result = recordCircuitBreakerOutcomeWithAudit({
      snapshot,
      outcome: 'failure',
      now: NOW,
    });
    assert.equal(result.snapshot.state, 'OPEN');
    assert.ok(result.audit);
    assert.equal(result.audit.reason, 'failure threshold reached');
  });
});
