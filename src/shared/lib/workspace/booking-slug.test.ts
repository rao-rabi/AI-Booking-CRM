import { describe, expect, it } from 'vitest';

import { firstFreeSlug, slugFor } from './booking-slug';

describe('slugFor', () => {
  it('turns a practice name into a booking address', () => {
    expect(slugFor('FSD Dentals')).toBe('fsd-dentals');
    expect(slugFor("St. Anne's Dental & Implant Clinic")).toBe('st-annes-dental-implant-clinic');
    expect(slugFor('Café Smile Ltd.')).toBe('cafe-smile-ltd');
  });

  it('keeps long names within the limit with room for a suffix', () => {
    const slug = slugFor('The Very Long Named Family and Cosmetic Dental Practice of Bristol');
    expect(slug.length).toBeLessThanOrEqual(36);
    expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('pads names too short or with no letters', () => {
    expect(slugFor('QS')).toBe('practice-qs');
    expect(slugFor('★★★')).toBe('practice');
  });
});

describe('firstFreeSlug', () => {
  it('uses the base when free, otherwise the next number', () => {
    expect(firstFreeSlug('fsd-dentals', [])).toBe('fsd-dentals');
    expect(firstFreeSlug('fsd-dentals', ['fsd-dentals', 'fsd-dentals-2'])).toBe('fsd-dentals-3');
  });
});
