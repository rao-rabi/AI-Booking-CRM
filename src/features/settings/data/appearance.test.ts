import { describe, expect, it } from 'vitest';

import { parsePreferences } from './appearance';

describe('parsePreferences', () => {
  it('keeps valid choices', () => {
    expect(parsePreferences('dark', 'compact')).toEqual({ theme: 'dark', density: 'compact' });
  });

  it('falls back to light and comfortable for missing or tampered cookies', () => {
    expect(parsePreferences(undefined, undefined)).toEqual({
      theme: 'light',
      density: 'comfortable',
    });
    expect(parsePreferences('"><script>', 'tiny')).toEqual({
      theme: 'light',
      density: 'comfortable',
    });
  });
});
