/**
 * Targeted branch coverage for observability/tracing.js uncovered paths.
 *
 * The existing observability.test.mjs covers withTraceSpan happy path.
 * This test covers:
 *   - annotateSpan: context value === undefined (skip setAttribute)
 *   - baggageCarrier: no correlationId (empty baggage string)
 *   - emitTraceSpan: sink is undefined (no-op)
 *   - withTraceSpan: error path (span.recordException + re-throw)
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { withTraceSpan } from '../../packages/domain/dist/index.js';

const now = new Date('2026-05-06T12:00:00.000Z');

describe('withTraceSpan — error path and uncovered branches', () => {
  it('re-throws error from run() and covers error span branches', async () => {
    const expectedError = new Error('deliberate test error');
    await assert.rejects(
      () =>
        withTraceSpan(
          { service: 'test', spanName: 'test-span', context: {}, now: () => now },
          async () => { throw expectedError; },
        ),
      (err) => err === expectedError,
    );
  });

  it('covers no-correlationId baggage branch (empty baggage string)', async () => {
    // context without correlationId → baggageCarrier returns { baggage: '' }
    const result = await withTraceSpan(
      {
        service: 'test',
        spanName: 'no-corr',
        context: { requestId: 'req-1', correlationId: undefined },
        now: () => now,
      },
      async () => 'result',
    );
    assert.equal(result, 'result');
  });

  it('covers sink=undefined branch in emitTraceSpan (no-op)', async () => {
    // No sink provided → input.sink?.() is skipped
    const result = await withTraceSpan(
      { service: 'test', spanName: 'no-sink', context: {}, now: () => now },
      async () => 42,
    );
    assert.equal(result, 42);
  });

  it('covers context value=undefined branch in annotateSpan', async () => {
    // context with undefined values → setAttribute not called for those keys
    const spans = [];
    await withTraceSpan(
      {
        service: 'test',
        spanName: 'undef-ctx',
        context: { requestId: 'req-x', tenantId: undefined, batchId: null },
        sink: (s) => spans.push(s),
        now: () => now,
      },
      async () => 'ok',
    );
    assert.equal(spans.length, 1);
    assert.equal(spans[0].status, 'ok');
  });

  it('covers non-Error throw branch (lines 35-36: String(error) and new Error path)', async () => {
    // Throwing a non-Error value (a string) exercises the
    //   error instanceof Error ? error.message : String(error)
    // and
    //   error instanceof Error ? error : new Error(errorMessage)
    // branches in the catch block.
    await assert.rejects(
      () =>
        withTraceSpan(
          { service: 'test', spanName: 'non-error-throw', context: {}, now: () => now },
          async () => { throw 'non-error-string'; },
        ),
      (err) => err === 'non-error-string',
    );
  });

  it('covers context ?? {} fallback in annotateSpan (no context provided)', async () => {
    // withTraceSpan called without context → annotateSpan: input.context ?? {}
    const result = await withTraceSpan(
      { service: 'test', spanName: 'no-ctx', now: () => now },
      async () => 'no-ctx-result',
    );
    assert.equal(result, 'no-ctx-result');
  });
});
