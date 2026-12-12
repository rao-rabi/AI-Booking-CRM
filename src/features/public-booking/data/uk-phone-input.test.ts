import { describe, expect, it } from 'vitest';

import { toUkE164 } from './uk-phone-input';

describe('toUkE164', () => {
  it.each([
    ['07700 900123', '+447700900123'],
    ['+44 7700-900123', '+447700900123'],
    ['0044 20 7946 0958', '+442079460958'],
  ])('reads %s', (input, expected) => {
    expect(toUkE164(input)).toBe(expected);
  });

  it.each(['12345', '+1 202 555 0143', '09012 345678', 'call me'])('rejects %s', (input) => {
    expect(toUkE164(input)).toBeNull();
  });
});
