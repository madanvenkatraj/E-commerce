import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { isValidEmail, formatCardNumber, isCardNumberKeyAllowed } from './format.js';

describe('isCardNumberKeyAllowed (Card Number keydown guard)', () => {
  test('allows digit keys', () => {
    for (const d of '0123456789') assert.equal(isCardNumberKeyAllowed(d), true);
  });

  test('blocks letters and symbols typed into the field', () => {
    for (const k of ['a', 'Z', 'e', '-', '.', '@', ' ']) assert.equal(isCardNumberKeyAllowed(k), false, k);
  });

  test('allows navigation and editing keys', () => {
    for (const k of ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End']) {
      assert.equal(isCardNumberKeyAllowed(k), true, k);
    }
  });

  test('allows shortcuts such as Ctrl+V and Cmd+A even for letter keys', () => {
    assert.equal(isCardNumberKeyAllowed('v', { ctrlKey: true }), true);
    assert.equal(isCardNumberKeyAllowed('a', { metaKey: true }), true);
  });
});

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
  });
});

describe('formatCardNumber (Card Number field)', () => {
  test('rejects letters and keeps only digits', () => {
    assert.equal(formatCardNumber('abcd'), '');
    assert.equal(formatCardNumber('4111a111b'), '4111 111');
  });

  test('groups digits in fours', () => {
    assert.equal(formatCardNumber('4111111111111111'), '4111 1111 1111 1111');
  });

  test('caps the value at 16 digits', () => {
    assert.equal(formatCardNumber('41111111111111119999'), '4111 1111 1111 1111');
  });

  test('a partial number stays short of 16 digits so submit rejects it', () => {
    const digits = formatCardNumber('4111 11').replace(/\s/g, '');
    assert.equal(/^\d{16}$/.test(digits), false);
  });

  test('a full 16-digit number passes the submit rule', () => {
    const digits = formatCardNumber('4111-1111-1111-1111').replace(/\s/g, '');
    assert.equal(/^\d{16}$/.test(digits), true);
  });
});
