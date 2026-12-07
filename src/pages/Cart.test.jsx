// The DOM globals must be installed before react-dom loads, so this import comes first.
import { dom } from '../../tests/jsdom-globals.mjs';
import { test, describe, beforeEach, afterEach, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { StoreProvider } from '../context/StoreContext';
import Cart from './Cart';

const h = React.createElement;
const STORAGE_KEY = 'shopease-state-v1';

let container;
let root;

beforeEach(() => {
  localStorage.clear();
  // One cart line, so the Remove button is present.
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ cart: [{ id: 401, qty: 1 }] }));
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
        h(MemoryRouter, { initialEntries: ['/cart'] }, h(Cart)),
      ),
    );
  });
};

describe('Cart remove confirmation dialog', () => {
  test('opens the confirmation dialog when Remove is clicked', async () => {
    await render();
    const removeBtn = container.querySelector('.cart-line__remove');
    assert.ok(removeBtn, 'a Remove button exists for the cart line');
    await act(async () => removeBtn.click());
    const dialog = container.querySelector('[role="dialog"]');
    assert.ok(dialog, 'the dialog is rendered');
    assert.equal(dialog.getAttribute('aria-label'), 'Remove this item?');
    assert.ok(dialog.closest('.modal-overlay'), 'the dialog sits inside the modal overlay');
  });

  test('the overlay is a viewport-fixed layer that centres the dialog', () => {
    // jsdom does no layout, so getBoundingClientRect cannot prove the centre here.
    // Instead assert the CSS contract that centres the dialog in the viewport.
    const css = fs.readFileSync(new URL('../styles/global.css', import.meta.url), 'utf8');
    const rule = css.match(/\.modal-overlay\s*\{([^}]*)\}/);
    assert.ok(rule, '.modal-overlay rule exists');
    const body = rule[1];
    assert.match(body, /position:\s*fixed/);
    assert.match(body, /inset:\s*0/);
    assert.match(body, /place-items:\s*center/);
  });
});
