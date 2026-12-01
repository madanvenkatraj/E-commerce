import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { isValidEmail } from './format.js';

describe('isValidEmail (used by the Register form)', () => {
  test('rejects the ticket inputs "a@b" and "@@"', () => {
    assert.equal(isValidEmail('a@b'), false);
    assert.equal(isValidEmail('@@'), false);
  });

  test('rejects text containing "@" without a real domain', () => {
    assert.equal(isValidEmail('user@'), false);
    assert.equal(isValidEmail('@example.com'), false);
    assert.equal(isValidEmail('user@example'), false);
    assert.equal(isValidEmail('user@example.c'), false);
    assert.equal(isValidEmail('plain text'), false);
    assert.equal(isValidEmail(''), false);
  });

  test('accepts a well-formed address, including surrounding spaces', () => {
    assert.equal(isValidEmail('name@example.com'), true);
    assert.equal(isValidEmail('  priya.sharma@mail.co.in  '), true);
  });
});
