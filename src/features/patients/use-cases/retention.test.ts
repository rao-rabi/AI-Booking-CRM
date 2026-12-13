import { describe, expect, test } from 'vitest';

import { retainUntil } from './retention';

describe('how long a record is kept', () => {
  test('an adult: 11 years after their last treatment', () => {
    expect(retainUntil('2026-03-14', '1980-01-01')).toBe('2037-03-14');
  });

  test('a child: until their 25th birthday when that is later', () => {
    expect(retainUntil('2026-03-14', '2020-06-01')).toBe('2045-06-01');
  });

  test('a teenager: 11 years when that is later than turning 25', () => {
    expect(retainUntil('2026-03-14', '2003-06-01')).toBe('2037-03-14');
  });

  test('no date of birth: 11 years after treatment', () => {
    expect(retainUntil('2026-03-14', null)).toBe('2037-03-14');
  });
});
