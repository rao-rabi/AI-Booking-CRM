import { describe, expect, it } from 'vitest';

import { parsePreferences } from './appearance';

describe('parsePreferences', () => {
  it('keeps valid choices', () => {
    expect(parsePreferences('light', 'compact')).toEqual({ theme: 'light', density: 'compact' });
  });

  it('falls back to dark and comfortable for missing or tampered cookies', () => {
    expect(parsePreferences(undefined, undefined)).toEqual({
      theme: 'dark',
      density: 'comfortable',
    });
    expect(parsePreferences('"><script>', 'tiny')).toEqual({
      theme: 'dark',
      density: 'comfortable',
    });
  });
});
