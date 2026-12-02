import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { validateRegistration } from './validateRegistration.js';

const valid = {
  name: 'Priya Sharma',
  email: 'priya@example.com',
  phone: '9876543210',
  password: 'secret123',
  confirm: 'secret123',
  terms: true,
};

describe('validateRegistration (Register submit gate)', () => {
  test('a complete valid form produces no errors', () => {
    assert.deepEqual(validateRegistration(valid), {});
  });

  test('ticket input "a@b" blocks submit with the email message', () => {
    const errs = validateRegistration({ ...valid, email: 'a@b' });
    assert.equal(errs.email, 'Enter an email address like name@example.com');
    assert.equal(Object.keys(errs).length, 1);
  });

  test('ticket input "@@" blocks submit with the email message', () => {
    const errs = validateRegistration({ ...valid, email: '@@' });
    assert.equal(errs.email, 'Enter an email address like name@example.com');
  });

  test('multi-part domains such as name@sub.example.co.in still pass', () => {
    assert.equal(validateRegistration({ ...valid, email: 'name@sub.example.co.in' }).email, undefined);
  });

  test('unticked terms block submit', () => {
    assert.equal(validateRegistration({ ...valid, terms: false }).terms, 'Accept the terms to create your account');
  });
});
