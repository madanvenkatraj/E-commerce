import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { buildMonthGrid, toLocalDateKey, parseLocalDateKey } from './calendarGrid.js';

describe('parseLocalDateKey (saved delivery date to Date)', () => {
  test('parses a key to the same local calendar day in every timezone', () => {
    const d = parseLocalDateKey('2026-06-04');
    assert.equal(d.getFullYear(), 2026);
    assert.equal(d.getMonth(), 5);
    assert.equal(d.getDate(), 4);
    assert.equal(toLocalDateKey(d), '2026-06-04');
  });

  test('returns null for a missing or malformed key', () => {
    assert.equal(parseLocalDateKey(null), null);
    assert.equal(parseLocalDateKey('04/06/2026'), null);
  });
});

describe('toLocalDateKey (saved delivery date)', () => {
  test('returns the clicked local day, not the UTC day', () => {
    // Local midnight on 5 Jun 2026: in UTC+5:30 this is 4 Jun 18:30 UTC.
    assert.equal(toLocalDateKey(new Date(2026, 5, 5, 0, 0, 0)), '2026-06-05');
  });

  test('zero-pads month and day', () => {
    assert.equal(toLocalDateKey(new Date(2026, 0, 9)), '2026-01-09');
  });
});

describe('delivery date boundaries (no one-day shift)', () => {
  test('the last day of a 31-day month keys as that same day', () => {
    // 31 Jul 2026 at local midnight must not become 30 Jul or 1 Aug.
    assert.equal(toLocalDateKey(new Date(2026, 6, 31, 0, 0, 0)), '2026-07-31');
  });

  test('the last cell of the grid keys to the last day of the month', () => {
    const grid = buildMonthGrid(2026, 6);
    const last = grid[grid.length - 1];
    assert.equal(last, 31);
    assert.equal(toLocalDateKey(new Date(2026, 6, last)), '2026-07-31');
  });

  test('each grid cell keys to its own day number, across a leap February', () => {
    const grid = buildMonthGrid(2024, 1).filter(Boolean);
    grid.forEach((day, i) => {
      assert.equal(toLocalDateKey(new Date(2024, 1, day)), `2024-02-${String(i + 1).padStart(2, '0')}`);
    });
  });

  test('the first day of the next year rolls over correctly', () => {
    assert.equal(toLocalDateKey(new Date(2026, 11, 31)), '2026-12-31');
    assert.equal(toLocalDateKey(new Date(2027, 0, 1)), '2027-01-01');
  });
});

describe('order date stamp (regression: UTC shift before 05:30 IST)', () => {
  test('an order placed just after local midnight keeps that local day', () => {
    // 00:30 on 5 Jan local time. In UTC+5:30 this is 4 Jan 19:00 UTC, so a
    // toISOString()-based stamp would read 4 Jan. The key must stay 5 Jan.
    assert.equal(toLocalDateKey(new Date(2026, 0, 5, 0, 30, 0)), '2026-01-05');
  });
});

describe('saved delivery date round-trip (west of UTC)', () => {
  test('a saved YYYY-MM-DD key renders the same local day it was clicked on', () => {
    // Evening of 4 Jun 2026 in New York is already 5 Jun in UTC. The key must
    // stay 4 Jun, and reparsing it as local time must label 4 Jun, not 3 Jun.
    const clicked = new Date(2026, 5, 4, 21, 0, 0);
    const key = toLocalDateKey(clicked);
    assert.equal(key, '2026-06-04');
    const reparsed = new Date(`${key}T00:00:00`);
    assert.equal(reparsed.getFullYear(), 2026);
    assert.equal(reparsed.getMonth(), 5);
    assert.equal(reparsed.getDate(), 4);
  });
});

describe('saved delivery date round-trip at a month boundary', () => {
  test('a date picked on 31 Jan keys and reparses to 31 Jan, not 30 Jan or 1 Feb', () => {
    // Late evening on 31 Jan 2026: in western zones this is already 1 Feb in UTC.
    const clicked = new Date(2026, 0, 31, 23, 30, 0);
    const key = toLocalDateKey(clicked);
    assert.equal(key, '2026-01-31');
    const reparsed = new Date(`${key}T00:00:00`);
    assert.equal(reparsed.getMonth(), 0);
    assert.equal(reparsed.getDate(), 31);
    assert.equal(toLocalDateKey(reparsed), key);
  });
});

describe('saved key weekday matches the picked day in any timezone', () => {
  // The weekday of a YYYY-MM-DD key is a calendar fact, so it is computed
  // with UTC arithmetic (zone-free) and compared with the local Date that
  // the picker and the 'Arriving by' label build from the same key.
  const keys = ['2026-06-04', '2026-01-31', '2026-03-01', '2024-02-29', '2026-12-31'];
  for (const key of keys) {
    test(`key ${key} renders the same weekday as its calendar day`, () => {
      const [y, m, d] = key.split('-').map(Number);
      const calendarWeekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
      const local = parseLocalDateKey(key);
      assert.equal(local.getDay(), calendarWeekday);
      assert.equal(local.getDate(), d);
      assert.equal(toLocalDateKey(local), key);
    });
  }
});

describe('buildMonthGrid (delivery calendar, Sun-first)', () => {
  test('a month starting on Sunday has no leading blanks', () => {
    // 1 Mar 2026 is a Sunday.
    const grid = buildMonthGrid(2026, 2);
    assert.equal(grid[0], 1);
    assert.equal(grid.filter((c) => c === null).length, 0);
  });

  test('a month starting on Monday has one leading blank under Sun', () => {
    // 1 Jun 2026 is a Monday, so the 1st sits in the Mon column.
    const grid = buildMonthGrid(2026, 5);
    assert.equal(grid[0], null);
    assert.equal(grid[1], 1);
  });

  test('a month starting on Saturday has six leading blanks', () => {
    // 1 Aug 2026 is a Saturday.
    const grid = buildMonthGrid(2026, 7);
    assert.equal(grid.slice(0, 6).every((c) => c === null), true);
    assert.equal(grid[6], 1);
  });

  test('day count matches the calendar, including leap February', () => {
    assert.equal(buildMonthGrid(2026, 1).filter(Boolean).length, 28);
    assert.equal(buildMonthGrid(2024, 1).filter(Boolean).length, 29);
    assert.equal(buildMonthGrid(2026, 6).filter(Boolean).length, 31);
  });

  test('the 1st of the month is always in the column of its weekday', () => {
    // 1 Feb 2026 is a Sunday; 1 Oct 2026 is a Thursday (index 4).
    const oct = buildMonthGrid(2026, 9);
    assert.equal(oct.indexOf(1), 4);
    assert.equal(new Date(2026, 9, 1).getDay(), 4);
  });
});
