// Node ESM hooks for component tests: compile .jsx with esbuild, resolve
// extensionless relative imports the way Vite does, and stub stylesheets.
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';

const isFile = async (path) => {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
};

export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (err) {
    if (!context.parentURL || !specifier.startsWith('.')) throw err;
    const base = new URL(specifier, context.parentURL);
    for (const ext of ['.jsx', '.js']) {
      const candidate = new URL(base.href + ext);
      if (await isFile(fileURLToPath(candidate))) return { url: candidate.href, shortCircuit: true };
    }
    throw err;
  }
}

export async function load(url, context, nextLoad) {
  if (url.endsWith('.css')) {
    return { format: 'module', source: 'export default {};', shortCircuit: true };
  }
  if (url.endsWith('.jsx')) {
    const source = await readFile(new URL(url), 'utf8');
    const { code } = await transform(source, {
      loader: 'jsx',
      jsx: 'automatic',
      format: 'esm',
      sourcefile: url,
    });
    return { format: 'module', source: code, shortCircuit: true };
  }
  return nextLoad(url, context);
}
