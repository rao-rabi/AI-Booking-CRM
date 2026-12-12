import { describe, expect, it } from 'vitest';

import { sparkPath } from './sparkline';

describe('sparkPath', () => {
  it('spreads points across the box with the highest at the top', () => {
    expect(sparkPath([0, 5, 10])).toBe('2.0,26.0 48.0,14.0 94.0,2.0');
  });

  it('draws nothing for a single point and a flat line for all zeros', () => {
    expect(sparkPath([4])).toBe('');
    expect(sparkPath([0, 0])).toBe('2.0,26.0 94.0,26.0');
  });
});
