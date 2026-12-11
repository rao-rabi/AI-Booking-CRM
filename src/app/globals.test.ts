import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';

import { compile } from 'tailwindcss';
import { beforeAll, describe, expect, test } from 'vitest';

const require = createRequire(import.meta.url);
let build: (classes: string[]) => string;

beforeAll(async () => {
  const css = await readFile(new URL('./globals.css', import.meta.url), 'utf8');
  const compiler = await compile(css, {
    loadStylesheet: async (id, base) => {
      const path = require.resolve(id === 'tailwindcss' ? 'tailwindcss/index.css' : id, {
        paths: [base],
      });
      return { path, base: dirname(path), content: await readFile(path, 'utf8') };
    },
  });
  build = (classes) => compiler.build(classes);
});

describe('design tokens', () => {
  test.each([
    ['bg-paper', '#f6f1e7'],
    ['bg-card', '#fffdf8'],
    ['text-ink', '#1c1a17'],
    ['text-pencil', '#8a8478'],
    ['border-vermilion', '#d9442b'],
    ['border-rule', '#e2dacb'],
  ])('%s uses %s', (utility, hex) => {
    const css = build([utility]);
    expect(css).toContain(`.${utility}`);
    expect(css).toContain(hex);
  });

  test.each(['bg-white', 'text-black', 'bg-red-500', 'text-slate-900', 'border-gray-200'])(
    'has no default colour %s',
    (utility) => {
      expect(build([utility])).not.toContain(`.${utility}`);
    },
  );
});

describe('font tokens', () => {
  test.each([
    ['font-display', '--font-instrument-serif'],
    ['font-ui', '--font-inter-tight'],
    ['font-mono', '--font-jetbrains-mono'],
    ['font-hand', '--font-caveat'],
  ])('%s uses the loaded font %s', (utility, variable) => {
    expect(build([utility])).toContain(`var(${variable})`);
  });
});
