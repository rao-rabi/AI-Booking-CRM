import { describe, expect, it } from 'vitest';

import { describeChange, formatPounds } from './numbers';

describe('money', () => {
  it('shows integer pence as whole pounds', () => {
    expect(formatPounds(1_245_050)).toBe('£12,451');
  });
});

describe('describeChange', () => {
  it('compares counts as a percentage of the previous period', () => {
    expect(describeChange(12, 10, 'count')).toEqual({ diff: 20, label: '+20%' });
    expect(describeChange(5, 10, 'count')).toEqual({ diff: -50, label: '-50%' });
  });

  it('compares rates in percentage points', () => {
    expect(describeChange(6, 8, 'points')).toEqual({ diff: -2, label: '-2 pts' });
  });

  it('does not divide by an empty previous period', () => {
    expect(describeChange(3, 0, 'count').label).toBe('New');
    expect(describeChange(0, 0, 'count').label).toBe('No change');
  });
});
