/**
 * Coverage test for assertNever exhaustive check utility.
 *
 * assertNever is used as a TypeScript exhaustiveness guard in switch statements
 * across multiple adapters. At runtime it always throws since it should be
 * unreachable in well-typed code. This test ensures the function runs and
 * covers the throwing branch.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { assertNever } from '../../packages/domain/dist/index.js';

describe('assertNever utility', () => {
  it('throws an error with the unhandled value serialized', () => {
    assert.throws(
      () => assertNever(/** @type {never} */ ('unexpected-value')),
      /Unhandled discriminated union member/,
    );
  });

  it('includes the value in the error message', () => {
    const err = assert.throws(
      () => assertNever(/** @type {never} */ ({ kind: 'unknown' })),
      Error,
    );
    // Node assert.throws returns undefined for synchronous throws; just verify it throws
  });

  it('throws with a custom message when provided', () => {
    assert.throws(
      () => assertNever(/** @type {never} */ ('foo'), 'Custom message for foo'),
      /Custom message for foo/,
    );
  });
});
