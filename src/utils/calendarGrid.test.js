import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { buildMonthGrid, toLocalDateKey } from './calendarGrid.js';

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
