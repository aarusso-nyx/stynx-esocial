/**
 * Targeted branch coverage for packages/domain/dist/observability/metrics.js
 * uncovered paths.
 *
 * Covers:
 *   - metricNameForStatus: 'retry', 'dlq', 'timeout', 'failed', and undefined paths
 *   - createNoopMetricEmitter: noop sink branch (lines 40-42)
 *   - buildMetricPayload: context ?? {} fallback (line 4 branch)
 *   - defaultMetricUnit: '_ms' suffix → 'Milliseconds' branch (line 63)
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  metricNameForStatus,
  createNoopMetricEmitter,
  buildMetricPayload,
  ESOCIAL_METRIC_NAMES,
} from '../../packages/domain/dist/index.js';

describe('metricNameForStatus — all branches', () => {
  it('returns retry metric for "retry" status', () => {
    const name = metricNameForStatus('retry');
    assert.equal(name, ESOCIAL_METRIC_NAMES.retry);
  });

  it('returns dlq metric for "dlq" status', () => {
    const name = metricNameForStatus('dlq');
    assert.equal(name, ESOCIAL_METRIC_NAMES.dlq);
  });

  it('returns timeout metric for "timeout" status', () => {
    const name = metricNameForStatus('timeout');
    assert.equal(name, ESOCIAL_METRIC_NAMES.timeout);
  });

  it('returns parserFailures metric for "failed" status', () => {
    const name = metricNameForStatus('failed');
    assert.equal(name, ESOCIAL_METRIC_NAMES.parserFailures);
  });

  it('returns undefined for an unknown status', () => {
    const name = metricNameForStatus(/** @type {any} */ ('unknown-status'));
    assert.equal(name, undefined);
  });
});

describe('createNoopMetricEmitter — noop sink branch', () => {
  it('creates an emitter that does not throw (noop sink)', () => {
    const emitter = createNoopMetricEmitter();
    assert.doesNotThrow(() => {
      emitter.emit(ESOCIAL_METRIC_NAMES.accepted, 1, {
        tenantId: 'tenant-a',
        environment: 'QUALIFICATION',
        eventClass: 'S-1299',
      });
    });
  });
});

describe('buildMetricPayload — context ?? {} fallback and _ms unit branch', () => {
  it('handles missing context (undefined → empty object fallback)', () => {
    const payload = buildMetricPayload({
      name: ESOCIAL_METRIC_NAMES.accepted,
      value: 1,
      // no context → context ?? {} branch
    });
    assert.ok(payload._aws);
    assert.ok(Array.isArray(payload._aws.CloudWatchMetrics));
  });

  it('uses Milliseconds unit for _ms metric names (line 63 branch)', () => {
    const payload = buildMetricPayload({
      name: ESOCIAL_METRIC_NAMES.xsdLatencyMs,
      value: 42,
      context: {},
      now: new Date('2026-05-06T00:00:00.000Z'),
    });
    assert.equal(payload._aws.CloudWatchMetrics[0].Metrics[0].Unit, 'Milliseconds');
  });

  it('uses None unit for _days_until_expiry metric names', () => {
    const payload = buildMetricPayload({
      name: ESOCIAL_METRIC_NAMES.certificateDaysUntilExpiry,
      value: 30,
      context: {},
      now: new Date('2026-05-06T00:00:00.000Z'),
      // no unit → defaultMetricUnit called → _days_until_expiry → 'None'
    });
    assert.equal(payload._aws.CloudWatchMetrics[0].Metrics[0].Unit, 'None');
  });
});
