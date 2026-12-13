import { expect, test } from '@playwright/test';

import { SIGNED_OUT } from './signed-out';

test.use({ storageState: SIGNED_OUT });

test('a patient can start booking from the public page without an account', async ({ page }) => {
  await page.goto('/book/riverside-dental');
  await expect(page.getByRole('heading', { name: 'What would you like to book?' })).toBeVisible();
  await page
    .getByRole('button', { name: /Check-up/ })
    .first()
    .click();
  await expect(page.getByText('Dr Hughes').first()).toBeVisible();
});
