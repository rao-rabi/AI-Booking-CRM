import { expect, test } from '@playwright/test';

test('pages carry the security headers', async ({ request }) => {
  const response = await request.get('/sign-in');
  const headers = response.headers();
  expect(headers['content-security-policy']).toMatch(/script-src[^;]*'nonce-/);
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
});

test('a practice owner who is not a platform admin cannot find the admin area', async ({
  page,
}) => {
  const response = await page.goto('/admin');
  expect(response?.status()).toBe(404);
});

test('a patient id from nowhere shows not found, not someone else’s record', async ({ page }) => {
  const response = await page.goto('/patients/00000000-0000-4000-8000-999999999999');
  expect(response?.status()).toBe(404);
});
