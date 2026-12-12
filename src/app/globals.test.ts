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

describe('theme', () => {
  test.each([
    ['bg-primary', '#0d7a73'],
    ['bg-background', '#f4f7f7'],
    ['text-muted-foreground', '#5b6b70'],
    ['bg-success-soft', '#e7f6ec'],
    ['text-ai', '#7c3aed'],
    ['border-border', '#dde6e6'],
    ['bg-sidebar', '#0e2b2c'],
  ])('%s uses %s', (utility, hex) => {
    const css = build([utility]);
    expect(css).toContain(`.${utility}`);
    expect(css).toContain(hex);
  });

  test.each(['bg-red-500', 'text-slate-900', 'border-gray-200', 'bg-blue-600'])(
    'has no off-brand default colour %s',
    (utility) => {
      expect(build([utility])).not.toContain(`.${utility}`);
    },
  );

  test('uses the Inter font for body text', () => {
    expect(build(['font-sans'])).toContain('var(--font-inter)');
  });
});
