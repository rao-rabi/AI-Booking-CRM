import { expect, test } from '@playwright/test';

import { SIGNED_OUT } from './signed-out';

test.use({ storageState: SIGNED_OUT });

test('a wrong password gets one generic message that names neither field', async ({ page }) => {
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill(`nobody.${Date.now()}@example.com`);
  await page.getByRole('textbox', { name: 'Password' }).fill('not-the-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.locator('form [role=alert]')).toHaveText('Wrong email or password.');
});

test('a signed-out visitor is sent to sign in', async ({ page }) => {
  await page.goto('/patients');
  await expect(page).toHaveURL(/\/sign-in/);
});

test('Try the demo opens the sample practice without an account', async ({ page }) => {
  await page.goto('/sign-in');
  await page.getByRole('button', { name: 'Try the demo' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByText('Riverside Dental Practice').first()).toBeVisible();
});
