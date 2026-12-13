import { describe, expect, it } from 'vitest';

import { treatmentArt } from './practice-art';

describe('treatmentArt', () => {
  it.each([
    ['Scale and polish', 'hygiene'],
    ['Root canal treatment', 'root-canal'],
    ['Emergency appointment', 'emergency'],
    ['Implant review', 'check-up'],
  ])('%s → %s', (name, art) => {
    expect(treatmentArt(name)).toBe(art);
  });
});
