import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { validateAddress } from './validateAddress.js';

const complete = {
  name: 'Asha Rao',
  phone: '9876543210',
  pincode: '411001',
  city: 'Pune',
  state: 'Maharashtra',
  line1: '12 MG Road',
};

describe('validateAddress', () => {
  test('returns no errors for a complete address', () => {
    assert.deepEqual(validateAddress(complete), {});
  });

  test('rejects an empty City with the required message', () => {
    const errs = validateAddress({ ...complete, city: '' });
    assert.equal(errs.city, 'Enter the city for this address');
  });

  test('rejects a City that is only whitespace', () => {
    const errs = validateAddress({ ...complete, city: '   ' });
    assert.equal(errs.city, 'Enter the city for this address');
  });

  test('reports only the City when it is the single missing field', () => {
    assert.deepEqual(Object.keys(validateAddress({ ...complete, city: '' })), ['city']);
  });

  test('rejects a missing state and a short phone number', () => {
    const errs = validateAddress({ ...complete, state: '', phone: '123' });
    assert.equal(errs.state, 'Select a state');
    assert.equal(errs.phone, 'Enter a 10-digit mobile number');
  });
});
