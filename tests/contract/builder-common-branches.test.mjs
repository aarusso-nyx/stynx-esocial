/**
 * Targeted branch coverage for packages/domain/dist/builders/common.js
 * uncovered paths (lines 31-32, 41, 48, 72-74, 82-88, 90-93).
 *
 * Covers:
 *   - nonEmptyString: false when value is not a non-empty string
 *   - requireEmptyArray: throws when array is non-empty (line 41)
 *   - readPath: returns undefined for missing segment (line 48)
 *   - fullRegistration: fallback for <14 digit input (lines 72-74)
 *   - moneyFromCents: throws DtoValidationError for non-integer (lines 82-83)
 *   - quantity: returns toFixed(4) for non-undefined value (lines 91-92)
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Import from the compiled builders index (common.js is re-exported through index)
// We can import common.js directly from the builders directory
import {
  nonEmptyString,
  requireEmptyArray,
  readPath,
  fullRegistration,
  moneyFromCents,
  quantity,
  DtoValidationError,
} from '../../packages/domain/dist/builders/common.js';

describe('common.js — nonEmptyString branch', () => {
  it('returns false for empty string', () => {
    assert.equal(nonEmptyString(''), false);
  });

  it('returns false for whitespace-only string', () => {
    assert.equal(nonEmptyString('   '), false);
  });

  it('returns false for number', () => {
    assert.equal(nonEmptyString(42), false);
  });

  it('returns true for non-empty string', () => {
    assert.equal(nonEmptyString('hello'), true);
  });
});

describe('common.js — requireEmptyArray throw path (line 41)', () => {
  it('throws DtoValidationError when array has elements', () => {
    assert.throws(
      () => requireEmptyArray(['item1', 'item2'], 'myField'),
      (err) => err instanceof DtoValidationError && err.fieldPaths.includes('myField'),
    );
  });

  it('throws DtoValidationError when value is not an array', () => {
    assert.throws(
      () => requireEmptyArray('not-an-array', 'myField'),
      (err) => err instanceof DtoValidationError,
    );
  });

  it('does not throw for empty array', () => {
    assert.doesNotThrow(() => requireEmptyArray([], 'myField'));
  });
});

describe('common.js — readPath undefined return (line 48)', () => {
  it('returns undefined for missing nested key', () => {
    const result = readPath({ a: { b: 1 } }, 'a.c');
    assert.equal(result, undefined);
  });

  it('returns undefined when intermediate is not an object', () => {
    const result = readPath({ a: 'string' }, 'a.b');
    assert.equal(result, undefined);
  });
});

describe('common.js — fullRegistration fallback (lines 72-74)', () => {
  it('returns default 14-digit fallback for short CNPJ (<14 digits)', () => {
    const result = fullRegistration('123');
    // digits.length < 14 → fallback '12345678000199'
    assert.match(result, /^12345678000199$/);
  });

  it('returns first 14 digits for long input', () => {
    const result = fullRegistration('12345678000195extra');
    assert.match(result, /^\d{14}$/);
    assert.equal(result, '12345678000195');
  });
});

describe('common.js — moneyFromCents non-integer path (lines 82-83)', () => {
  it('throws DtoValidationError for float input', () => {
    assert.throws(
      () => moneyFromCents(10.5),
      (err) => err instanceof DtoValidationError,
    );
  });

  it('throws DtoValidationError for non-number input', () => {
    assert.throws(
      () => moneyFromCents('100'),
      (err) => err instanceof DtoValidationError,
    );
  });

  it('returns formatted money string for valid integer input', () => {
    assert.equal(moneyFromCents(150), '1.50');
    assert.equal(moneyFromCents(0), '0.00');
  });
});

describe('common.js — quantity with non-undefined value (lines 91-92)', () => {
  it('returns value.toFixed(4) for numeric input', () => {
    assert.equal(quantity(1.5), '1.5000');
    assert.equal(quantity(10), '10.0000');
    assert.equal(quantity(0), '0.0000');
  });

  it('returns "1.0000" for undefined input', () => {
    assert.equal(quantity(undefined), '1.0000');
  });
});
