import { expect, test } from 'vitest';

import config from './release-please-config.json';
import { TYPES } from './scripts/title-rules.mjs';

const sections = config.packages['.']['changelog-sections'];

test('every allowed commit type has a changelog section', () => {
  expect(sections.map((section) => section.type).sort()).toEqual([...TYPES].sort());
});

test('only features and fixes appear in the changelog', () => {
  const visible = sections.filter((section) => !section.hidden).map((section) => section.type);
  expect(visible).toEqual(['feat', 'fix']);
});

test('tags are plain versions such as v0.1.0', () => {
  expect(config.packages['.']['include-component-in-tag']).toBe(false);
});
