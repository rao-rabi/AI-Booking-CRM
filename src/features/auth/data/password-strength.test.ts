import { describe, expect, test } from 'vitest';

import { passwordStrength } from './password-strength';

describe('passwordStrength', () => {
  test('under 12 characters is not enough yet', () => {
    expect(passwordStrength('Sh0rt!')).toEqual({ score: 0, label: 'At least 12 characters' });
  });

  test('length and a mix of characters each make it stronger', () => {
    expect(passwordStrength('plainlowercase').score).toBe(1);
    expect(passwordStrength('plain lowercase long').score).toBe(2);
    expect(passwordStrength('Mixed-Case-and-9-long').score).toBe(3);
  });

  test('warns when the password contains the email name', () => {
    expect(passwordStrength('amira-dental-2026!', 'amira@example.com')).toEqual({
      score: 1,
      label: 'Avoid using your email in it',
    });
  });
});
