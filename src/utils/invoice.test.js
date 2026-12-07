import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildInvoiceText } from './invoice.js';

describe('buildInvoiceText', () => {
  const order = {
    id: 'SE-1001',
    date: '2025-01-15',
    status: 'Delivered',
    payment: 'UPI',
    address: '12 MG Road, Pune',
    total: 1500,
    items: [{ id: 1, name: 'Desk Lamp', qty: 2, price: 750 }],
  };

  it('includes the order id, item line and total', () => {
    const text = buildInvoiceText(order);
    assert.match(text, /Order ID: SE-1001/);
    assert.match(text, /Desk Lamp \| Qty 2/);
    assert.match(text, /Total: ₹1,500/);
  });

  it('does not include data from other orders', () => {
    const text = buildInvoiceText(order);
    assert.doesNotMatch(text, /SE-1002/);
  });
});
