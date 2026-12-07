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

  it('lists every item line of a multi-item order with line totals', () => {
    const multi = {
      ...order,
      total: 2750,
      items: [
        { id: 1, name: 'Desk Lamp', qty: 2, price: 750 },
        { id: 2, name: 'Notebook', qty: 1, price: 250 },
        { id: 3, name: 'Pen Set', qty: 3, price: 500 },
      ],
    };
    const text = buildInvoiceText(multi);
    assert.match(text, /Desk Lamp \| Qty 2 \| ₹750 each \| ₹1,500/);
    assert.match(text, /Notebook \| Qty 1 \| ₹250 each \| ₹250/);
    assert.match(text, /Pen Set \| Qty 3 \| ₹500 each \| ₹1,500/);
    assert.match(text, /Total: ₹2,750/);
  });

  it('still renders the header and total for an order with no items', () => {
    const empty = { ...order, items: [], total: 0 };
    const text = buildInvoiceText(empty);
    assert.match(text, /Order ID: SE-1001/);
    assert.doesNotMatch(text, / \| Qty /);
    assert.match(text, /Total: ₹0/);
  });

  it('formats large totals with Indian digit grouping', () => {
    const big = { ...order, total: 1250000, items: [{ id: 9, name: 'Sofa', qty: 1, price: 1250000 }] };
    const text = buildInvoiceText(big);
    assert.match(text, /Total: ₹12,50,000/);
  });

  it('rounds fractional prices to whole rupees', () => {
    const frac = { ...order, total: 99.6, items: [{ id: 4, name: 'Mug', qty: 1, price: 99.6 }] };
    const text = buildInvoiceText(frac);
    assert.match(text, /Mug \| Qty 1 \| ₹100 each/);
    assert.match(text, /Total: ₹100/);
  });
});
