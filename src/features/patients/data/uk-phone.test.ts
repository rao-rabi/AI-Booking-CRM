import { expect, test } from 'vitest';

import { formatUkPhone } from './uk-phone';

test('shows UK numbers in the national form and leaves others alone', () => {
  expect(formatUkPhone('+447700900101')).toBe('07700 900101');
  expect(formatUkPhone('+353861234567')).toBe('+353861234567');
});
