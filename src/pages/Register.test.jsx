// The DOM globals must be installed before react-dom loads, so this import comes first.
import { dom } from '../../tests/jsdom-globals.mjs';
import { test, describe, beforeEach, afterEach, after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { StoreProvider } from '../context/StoreContext';
import Register from './Register';

const h = React.createElement;

function LocationProbe() {
  const loc = useLocation();
  return h('div', { 'data-testid': 'location' }, loc.pathname);
}

let container;
let root;

beforeEach(() => {
  localStorage.clear();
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
        h(MemoryRouter, { initialEntries: ['/register'] },
          h(Routes, null,
            h(Route, { path: '/register', element: h(Register) }),
            h(Route, { path: '/', element: h('div', null, 'HOME PAGE') }),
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

const fillForm = async ({ email }) => {
  await setValue(document.querySelector('#reg-name'), 'Priya Sharma');
  await setValue(document.querySelector('#reg-email'), email);
  await setValue(document.querySelector('#reg-phone'), '9876543210');
  await setValue(document.querySelector('#reg-password'), 'secret123');
  await setValue(document.querySelector('#reg-confirm'), 'secret123');
  const terms = document.querySelector('.auth__terms input[type="checkbox"]');
  await act(async () => {
    terms.click();
  });
  if (!terms.checked) throw new Error('terms checkbox did not tick');
};

const submit = async () => {
  const form = document.querySelector('form.auth__form');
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
const emailError = () => document.querySelector('#reg-email')?.closest('.field')?.querySelector('.field__error') ?? null;

describe('Register submit wiring', () => {
  test('shows the inline email error and stays on /register for "a@b"', async () => {
    await render();
    await fillForm({ email: 'a@b' });
    await submit();
    assert.equal(emailError()?.textContent.includes('Enter an email address like name@example.com'), true, 'inline email error should show the ticket message');
    assert.equal(document.querySelector('#reg-email').closest('.field').classList.contains('field--invalid'), true);
    assert.equal(location(), '/register', 'form must not navigate away');
    assert.equal(document.body.textContent.includes('HOME PAGE'), false, 'Home route must not render');
  });

  test('rejects "@@" the same way', async () => {
    await render();
    await fillForm({ email: '@@' });
    await submit();
    assert.equal(emailError()?.textContent.includes('Enter an email address like name@example.com'), true, 'inline email error should show the ticket message');
    assert.equal(location(), '/register', 'form must not navigate away');
    assert.equal(document.body.textContent.includes('HOME PAGE'), false, 'Home route must not render');
  });

  test('regression: "name@" is rejected with the inline error and no navigation', async () => {
    await render();
    await fillForm({ email: 'name@' });
    await submit();
    assert.equal(emailError()?.textContent.includes('Enter an email address like name@example.com'), true, '"name@" must show the email error');
    assert.equal(location(), '/register', '"name@" must not navigate away');
    assert.equal(document.body.textContent.includes('HOME PAGE'), false, '"name@" must not reach Home');
  });

  test('regression: "@example.com" is rejected with the inline error and no navigation', async () => {
    await render();
    await fillForm({ email: '@example.com' });
    await submit();
    assert.equal(emailError()?.textContent.includes('Enter an email address like name@example.com'), true, '"@example.com" must show the email error');
    assert.equal(location(), '/register', '"@example.com" must not navigate away');
    assert.equal(document.body.textContent.includes('HOME PAGE'), false, '"@example.com" must not reach Home');
  });

  test('regression: "a@@b.com" is rejected with the inline error and no navigation', async () => {
    await render();
    await fillForm({ email: 'a@@b.com' });
    await submit();
    assert.equal(emailError()?.textContent.includes('Enter an email address like name@example.com'), true, '"a@@b.com" must show the email error');
    assert.equal(location(), '/register', '"a@@b.com" must not navigate away');
    assert.equal(document.body.textContent.includes('HOME PAGE'), false, '"a@@b.com" must not reach Home');
  });

  test('a valid email (plus sign and subdomain) submits and navigates to Home', async () => {
    await render();
    await fillForm({ email: 'priya+shop@mail.example.co.in' });
    await submit();
    const navigated = await waitFor(() => location() === '/');
    assert.equal(navigated, true, `expected navigation to /, stayed on ${location()}`);
    assert.equal(document.body.textContent.includes('HOME PAGE'), true, 'Home route should render');
    assert.equal(emailError(), null);
  });
});

describe('Password visibility toggles', () => {
  test('the Password eye button toggles only the password field', async () => {
    await render();
    const pw = document.querySelector('#reg-password');
    const confirm = document.querySelector('#reg-confirm');
    const eye = pw.closest('.input-wrap').querySelector('button');
    assert.equal(pw.type, 'password');
    await act(async () => eye.click());
    assert.equal(pw.type, 'text', 'password field should be revealed');
    assert.equal(confirm.type, 'password', 'confirm field must stay hidden');
  });
});
