import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { isCardNumberKeyAllowed, formatCardNumber } from './format';

describe('isCardNumberKeyAllowed', () => {
  test('lets digits through', () => {
    for (const d of '0123456789') assert.equal(isCardNumberKeyAllowed(d), true, d);
  });

  test('blocks letters and other printable characters', () => {
    for (const k of ['a', 'Z', '-', '+', '.', '@', ' ']) assert.equal(isCardNumberKeyAllowed(k), false, k);
  });

  test('keeps editing and navigation keys working', () => {
    for (const k of ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End']) {
      assert.equal(isCardNumberKeyAllowed(k), true, k);
    }
  });

  test('lets shortcuts such as Ctrl+V and Cmd+A through', () => {
    assert.equal(isCardNumberKeyAllowed('v', { ctrlKey: true }), true);
    assert.equal(isCardNumberKeyAllowed('a', { metaKey: true }), true);
  });
});

describe('formatCardNumber', () => {
  test('strips letters and groups digits in fours', () => {
    assert.equal(formatCardNumber('4111abc1111'), '4111 1111');
  });

  test('returns an empty string for letters only', () => {
    assert.equal(formatCardNumber('abcd'), '');
  });

  test('caps the value at 16 digits', () => {
    assert.equal(formatCardNumber('12345678901234567890'), '1234 5678 9012 3456');
  });
});
