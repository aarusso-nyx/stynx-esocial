/**
 * Targeted branch coverage for packages/contracts/dist/idempotency.js
 * uncovered paths.
 *
 * Existing tests call buildEsocialIdempotencyKey with no rectification,
 * no exclusion, and empty source_entity_ids.  This test covers:
 *   - markerValue: truthy marker path (line 32) via rectification
 *   - normalizedList: non-empty array path (line 37) via source_entity_ids
 *   - exclusion marker path via exclusion marker
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { buildEsocialIdempotencyKey } from '../../packages/contracts/dist/index.js';

const BASE = {
  family: 'request',
  tenant_id: '00000000-0000-4000-8000-000000000101',
  environment: 'QUALIFICATION',
  event_class: 'S-1200',
  source_event_id: 'evt-1',
  payload_hash: 'sha256:abc123',
};

describe('buildEsocialIdempotencyKey — uncovered branch paths', () => {
  it('covers normalizedList non-empty path (line 37) with source_entity_ids', () => {
    const result = buildEsocialIdempotencyKey({
      ...BASE,
      source_entity_ids: ['id-b', 'id-a'], // sorted → id-a,id-b
    });
    assert.ok(result.value.includes('id-a%2Cid-b'), `Expected sorted ids in key: ${result.value}`);
  });

  it('covers markerValue truthy path (line 32) with rectification marker', () => {
    const result = buildEsocialIdempotencyKey({
      ...BASE,
      rectification: { marker: 'rect', reference: 'ref-123' },
    });
    assert.ok(result.value.includes('rect~ref-123'), `Expected rect marker in key: ${result.value}`);
  });

  it('covers markerValue truthy path (line 32) with exclusion marker', () => {
    const result = buildEsocialIdempotencyKey({
      ...BASE,
      exclusion: { marker: 'excl', reference: 'excl-456' },
    });
    assert.ok(result.value.includes('excl~excl-456'), `Expected excl marker in key: ${result.value}`);
  });

  it('normalizedList with single source_entity_id is still wrapped in array path', () => {
    const result = buildEsocialIdempotencyKey({
      ...BASE,
      source_entity_ids: ['only-one'],
    });
    assert.ok(result.value.includes('only-one'), `Expected id in key: ${result.value}`);
  });
});
