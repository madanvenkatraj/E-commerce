// Node module hook so `node --test` can load .jsx files (used by component tests).
// Compiles JSX with esbuild, which ships with Vite.
import { register } from 'node:module';

register('./jsx-hooks.mjs', import.meta.url);
