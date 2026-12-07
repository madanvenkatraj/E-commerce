// Installs a browser-like DOM on globalThis for component tests.
// Must be imported BEFORE react-dom, so react-dom sees `window` and `document`
// when it loads (ES imports are evaluated before any code in the test file).
import { JSDOM } from 'jsdom';

export const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/' });

const expose = (key, value) => {
  Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
};

expose('window', dom.window);
expose('document', dom.window.document);
expose('navigator', dom.window.navigator);
expose('HTMLElement', dom.window.HTMLElement);
expose('localStorage', dom.window.localStorage);
expose('IS_REACT_ACT_ENVIRONMENT', true);
