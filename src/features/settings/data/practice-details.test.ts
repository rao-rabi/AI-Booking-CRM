import { describe, expect, test } from 'vitest';

import { normalisePostcode, normaliseWebsite, practiceDetailsSchema } from './practice-details';

const valid = {
  name: 'Riverside Dental',
  addressLine1: '12 High Street',
  addressLine2: '',
  town: 'Bristol',
  postcode: 'bs1 4dj',
  phone: '0117 496 0000',
  email: 'hello@riverside.example',
  website: 'riverside.example',
  slug: 'Riverside-Dental',
  bookingEnabled: 'on',
};

describe('practiceDetailsSchema', () => {
  test('tidies UK details into the stored form', () => {
    expect(practiceDetailsSchema.parse(valid)).toEqual({
      ...valid,
      addressLine2: null,
      postcode: 'BS1 4DJ',
      phone: '+441174960000',
      website: 'https://riverside.example',
      slug: 'riverside-dental',
      bookingEnabled: true,
    });
  });

  test('explains what is wrong in plain words', () => {
    const result = practiceDetailsSchema.safeParse({
      ...valid,
      postcode: '12345',
      slug: 'my practice',
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => i.message)).toEqual([
      'Enter a UK postcode, such as SW1A 1AA.',
      'Use lower-case letters, numbers and single hyphens, such as riverside-dental.',
    ]);
  });

  test('treats a missing checkbox as booking switched off', () => {
    const { bookingEnabled, ...rest } = valid;
    expect(bookingEnabled).toBe('on');
    expect(practiceDetailsSchema.parse(rest).bookingEnabled).toBe(false);
  });
});

describe('normalisers', () => {
  test('accept real UK postcodes and web addresses only', () => {
    expect(normalisePostcode('SW1A1AA')).toBe('SW1A 1AA');
    expect(normalisePostcode('W1')).toBeNull();
    expect(normaliseWebsite('https://example.co.uk/about')).toBe('https://example.co.uk/about');
    expect(normaliseWebsite('not a site')).toBeNull();
  });
});
