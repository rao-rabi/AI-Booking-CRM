import { describe, expect, test } from 'vitest';

import { recallLabel } from './recall-choices';

describe('recall interval labels', () => {
  test('an empty interval names the practice default it falls back to', () => {
    expect(recallLabel(null)).toBe('Default (6 months)');
  });

  test('a set interval reads as how often', () => {
    expect(recallLabel(3)).toBe('Every 3 months');
  });
});
