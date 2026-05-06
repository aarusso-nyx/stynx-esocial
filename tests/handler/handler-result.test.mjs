/**
 * Targeted coverage for services/shared handler-result utility.
 *
 * This function is used by retention-sweeper, lgpd, certificado, and
 * http-gateway handlers. It creates a structured logger and returns a
 * HandlerResult object. Testing it here covers the 0% function gap.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { handlerResult } from '../../services/shared/dist/index.js';

describe('handlerResult utility', () => {
  it('returns a HandlerResult with the correct service name and record count', () => {
    const result = handlerResult('esocial-test', 5);
    assert.equal(result.service, 'esocial-test');
    assert.equal(result.records, 5);
    assert.equal(result.boundary, 'esocial');
  });

  it('returns records=0 when handler is called with zero records', () => {
    const result = handlerResult('esocial-test-zero', 0);
    assert.equal(result.records, 0);
    assert.equal(result.boundary, 'esocial');
  });

  it('boundary is always the literal string esocial', () => {
    const result = handlerResult('any-service', 100);
    assert.equal(result.boundary, 'esocial');
  });
});
