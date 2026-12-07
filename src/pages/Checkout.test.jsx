// The DOM globals must be installed before react-dom loads, so this import comes first.
import { dom } from '../../tests/jsdom-globals.mjs';
import { test, describe, beforeEach, afterEach, after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { StoreProvider } from '../context/StoreContext';
import Checkout from './Checkout';
import { buildMonthGrid, toLocalDateKey, parseLocalDateKey } from '../utils/calendarGrid';

const h = React.createElement;
const STORAGE_KEY = 'shopease-state-v1';

function LocationProbe() {
  const loc = useLocation();
  return h('div', { 'data-testid': 'location' }, loc.pathname);
}

let container;
let root;

beforeEach(() => {
  // No saved addresses, so the form opens on "Deliver to a new address".
  localStorage.clear();
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ addresses: [] }));
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

after(() => {
  dom.window.close();
});

const render = async () => {
  await act(async () => {
    root.render(
      h(StoreProvider, null,
        h(MemoryRouter, { initialEntries: ['/checkout'] },
          h(Routes, null,
            h(Route, { path: '/checkout', element: h(Checkout) }),
            h(Route, { path: '/payment', element: h('div', null, 'PAYMENT PAGE') }),
          ),
          h(LocationProbe),
        ),
      ),
    );
  });
};

const setValue = async (el, value) => {
  const proto = Object.getPrototypeOf(el);
  const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
  await act(async () => {
    setter.call(el, value);
    el.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  });
};

const fillAddress = async ({ city }) => {
  await setValue(document.querySelector('#co-name'), 'Priya Sharma');
  await setValue(document.querySelector('#co-phone'), '9876543210');
  await setValue(document.querySelector('#co-pincode'), '411001');
  await setValue(document.querySelector('#co-city'), city);
  await setValue(document.querySelector('#co-line1'), 'Flat 4, MG Road');
  const state = document.querySelector('#co-state');
  await act(async () => {
    state.value = 'Maharashtra';
    state.dispatchEvent(new dom.window.Event('change', { bubbles: true }));
  });
};

const submit = async () => {
  const form = document.querySelector('form.checkout');
  await act(async () => {
    form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
  });
};

const location = () => document.querySelector('[data-testid="location"]').textContent;
const waitFor = async (check, ms = 2000) => {
  const start = Date.now();
  while (!check()) {
    if (Date.now() - start > ms) return false;
    await act(async () => new Promise((r) => setTimeout(r, 20)));
  }
  return true;
};
const cityError = () => document.querySelector('#co-city')?.closest('.field')?.querySelector('.field__error') ?? null;

describe('Checkout delivery-date picker', () => {
  test('clicking a day shows the same day on the trigger with a literal date string', async () => {
    await render();
    await act(async () => document.querySelector('.datepicker__trigger').click());
    // Pick the first selectable day in the grid; its literal dd is read from the cell.
    const cell = [...document.querySelectorAll('.datepicker__day')].find((b) => !b.disabled);
    assert.ok(cell, 'a selectable day should be rendered');
    const dayNumber = Number(cell.textContent);
    // The picker opens on the current month and only offers days from tomorrow
    // through 30 days ahead, so the clicked day is this month's dayNumber, or next
    // month's if this month's has already passed. The expected weekday is derived
    // from that date itself, not from where the cell sits in the DOM.
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let clicked = new Date(today.getFullYear(), today.getMonth(), dayNumber);
    if (clicked <= today) clicked = new Date(today.getFullYear(), today.getMonth() + 1, dayNumber);
    const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const expectedWeekday = weekdayNames[clicked.getDay()];
    await act(async () => cell.click());
    const label = document.querySelector('.datepicker__trigger').textContent;
    // The trigger must name the clicked day's weekday and day number. A one-day shift
    // changes both, so this fails for an off-by-one in either direction.
    assert.ok(label.startsWith(expectedWeekday), `trigger "${label}" should be a ${expectedWeekday}`);
    assert.ok(label.includes(` ${dayNumber} `), `trigger "${label}" should contain day ${dayNumber}`);
  });

  test('the day picked is saved to checkout.date as a literal YYYY-MM-DD of the clicked day', async () => {
    await render();
    await act(async () => document.querySelector('.datepicker__trigger').click());
    const cell = [...document.querySelectorAll('.datepicker__day')].find((b) => !b.disabled);
    assert.ok(cell, 'a selectable day should be rendered');
    const dayNumber = Number(cell.textContent);
    await act(async () => cell.click());
    await fillAddress({ city: 'Pune' });
    await submit();
    const navigated = await waitFor(() => location() === '/payment');
    assert.equal(navigated, true, `expected /payment, stayed on ${location()}`);
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)).checkout.date;
    // Literal format check: the saved day part must equal the clicked day, never dayNumber-1 or +1.
    assert.match(saved, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(Number(saved.slice(8, 10)), dayNumber, `saved ${saved} should end in day ${dayNumber}`);
  });

  test('the value the user picked is the value saved and shown on the Payment page, not a neighbour', async () => {
    await render();
    await act(async () => document.querySelector('.datepicker__trigger').click());
    const cell = [...document.querySelectorAll('.datepicker__day')].find((b) => !b.disabled);
    assert.ok(cell, 'a selectable day should be rendered');
    const dayNumber = Number(cell.textContent);
    await act(async () => cell.click());
    // Reopen: the highlighted cell must be the picked day itself (value-based check).
    await act(async () => document.querySelector('.datepicker__trigger').click());
    const selected = [...document.querySelectorAll('.datepicker__day.is-selected')];
    assert.equal(selected.length, 1, 'exactly one day should be highlighted after picking');
    assert.equal(Number(selected[0].textContent), dayNumber, 'the highlighted day must be the clicked day');
    await act(async () => document.querySelector('.datepicker__trigger').click());
    await fillAddress({ city: 'Pune' });
    await submit();
    const navigated = await waitFor(() => location() === '/payment');
    assert.equal(navigated, true, `expected /payment, stayed on ${location()}`);
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)).checkout.date;
    // The saved key, parsed back the way Payment does, must be the clicked day.
    const back = parseLocalDateKey(saved);
    assert.equal(back.getDate(), dayNumber, `saved ${saved} should parse back to day ${dayNumber}`);
    assert.equal(toLocalDateKey(back), saved, `saved ${saved} should round-trip`);
  });
});

// Pins the process timezone (Node re-reads TZ when process.env.TZ changes) and
// checks the picker: the day clicked is the day the trigger shows and the day
// saved to checkout.date. Covers zones behind UTC, UTC and zones ahead of UTC.
describe('Checkout delivery-date picker is not shifted in any timezone', () => {
  const zones = ['America/Los_Angeles', 'UTC', 'Asia/Kolkata', 'Pacific/Kiritimati'];
  const originalTz = process.env.TZ;
  after(() => {
    if (originalTz === undefined) delete process.env.TZ;
    else process.env.TZ = originalTz;
  });

  for (const zone of zones) {
    test(`in ${zone} the trigger and saved key both name the clicked day`, async () => {
      process.env.TZ = zone;
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ addresses: [] }));
      await render();
      await act(async () => document.querySelector('.datepicker__trigger').click());
      // The first enabled cell is tomorrow or later within 30 days. Its month is
      // this month, or next month if this month's day has already passed.
      const picked = [...document.querySelectorAll('.datepicker__day')].find((b) => !b.disabled);
      assert.ok(picked, 'a selectable day should be rendered');
      const dayNumber = Number(picked.textContent);
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      let clicked = new Date(today.getFullYear(), today.getMonth(), dayNumber);
      if (clicked <= today) clicked = new Date(today.getFullYear(), today.getMonth() + 1, dayNumber);
      const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      await act(async () => picked.click());
      const shown = document.querySelector('.datepicker__trigger').textContent;
      assert.ok(shown.startsWith(weekdayNames[clicked.getDay()]), `in ${zone} trigger "${shown}" should start with ${weekdayNames[clicked.getDay()]}`);
      assert.ok(shown.includes(` ${dayNumber} `), `in ${zone} trigger "${shown}" should contain day ${dayNumber}`);
      await fillAddress({ city: 'Pune' });
      await submit();
      const navigated = await waitFor(() => location() === '/payment');
      assert.equal(navigated, true, `in ${zone} expected /payment, stayed on ${location()}`);
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)).checkout.date;
      assert.equal(saved, toLocalDateKey(clicked), `in ${zone} saved ${saved} should be the clicked local day`);
    });
  }
});

describe('Checkout delivery-date helpers (literal expectations)', () => {
  test('toLocalDateKey keeps the local calendar day at local midnight', () => {
    // Local-midnight dates: a UTC conversion would move these to the previous day in IST.
    assert.equal(toLocalDateKey(new Date(2026, 2, 14)), '2026-03-14');
    assert.equal(toLocalDateKey(new Date(2026, 0, 1)), '2026-01-01');
    assert.equal(toLocalDateKey(new Date(2026, 11, 31)), '2026-12-31');
  });

  test('toLocalDateKey zero-pads month and day and handles leap day', () => {
    assert.equal(toLocalDateKey(new Date(2028, 1, 29)), '2028-02-29');
    assert.equal(toLocalDateKey(new Date(2026, 8, 5)), '2026-09-05');
  });

  test('buildMonthGrid places March 2026 (starts on a Sunday) with 31 days and no lead cells', () => {
    const cells = buildMonthGrid(2026, 2);
    assert.equal(cells.length, 31);
    assert.equal(cells[0], 1);
    assert.equal(cells[30], 31);
  });

  test('buildMonthGrid pads April 2026 with three leading blanks (April 1 is a Wednesday)', () => {
    const cells = buildMonthGrid(2026, 3);
    assert.deepEqual(cells.slice(0, 4), [null, null, null, 1]);
    assert.equal(cells.length, 33);
  });
});

// Regression guard for the one-day shift ticket. The saved YYYY-MM-DD key is
// read back on the Payment page with parseLocalDateKey; this pins that the
// same calendar day comes back in zones on both sides of UTC, and across a
// month boundary where an off-by-one would be most visible.
describe('Saved delivery date round-trips to the same local day', () => {
  const zones = ['America/Los_Angeles', 'UTC', 'Asia/Kolkata', 'Pacific/Kiritimati'];
  const originalTz = process.env.TZ;
  after(() => {
    if (originalTz === undefined) delete process.env.TZ;
    else process.env.TZ = originalTz;
  });

  for (const zone of zones) {
    test(`in ${zone} a picked day keeps its key and its weekday label`, () => {
      process.env.TZ = zone;
      for (const picked of [new Date(2026, 1, 28), new Date(2026, 2, 1), new Date(2026, 11, 31)]) {
        const key = toLocalDateKey(picked);
        const back = parseLocalDateKey(key);
        assert.equal(toLocalDateKey(back), key, `in ${zone} ${key} should round-trip`);
        assert.equal(back.getDate(), picked.getDate(), `in ${zone} ${key} should keep its day of month`);
        assert.equal(back.getDay(), picked.getDay(), `in ${zone} ${key} should keep its weekday`);
      }
    });
  }
});

describe('Checkout required City field', () => {
  test('an empty City shows the inline message and does not continue to payment', async () => {
    await render();
    await fillAddress({ city: '' });
    await submit();
    assert.ok(cityError(), 'inline City error should be rendered');
    assert.equal(cityError().textContent.includes('Enter the city for this address'), true);
    assert.equal(document.querySelector('#co-city').closest('.field').classList.contains('field--invalid'), true);
    assert.equal(location(), '/checkout');
  });

  test('a whitespace-only City is rejected the same way', async () => {
    await render();
    await fillAddress({ city: '   ' });
    await submit();
    assert.ok(cityError(), 'inline City error should be rendered for whitespace');
    assert.equal(location(), '/checkout');
  });

  test('a filled City continues to payment', async () => {
    await render();
    await fillAddress({ city: 'Pune' });
    await submit();
    const errs = [...document.querySelectorAll('.field__error')].map((n) => n.textContent);
    assert.equal(cityError(), null, `unexpected errors: ${JSON.stringify(errs)} addrError=${document.querySelector('.field__error[role="alert"]')?.textContent}`);
    const navigated = await waitFor(() => location() === '/payment');
    const shown = [...document.querySelectorAll('.field__error')].map((n) => n.textContent);
    assert.equal(navigated, true, `expected navigation to /payment, stayed on ${location()}; errors=${JSON.stringify(shown)}`);
  });
});
