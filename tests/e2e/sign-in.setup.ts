import { expect, test as setup } from '@playwright/test';

// One sign-in for the whole run: each wrong or repeated attempt counts against rate limits.
setup('sign in to the demo practice', async ({ page }) => {
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill(process.env.DEMO_EMAIL ?? '');
  await page.getByRole('textbox', { name: 'Password' }).fill(process.env.DEMO_PASSWORD ?? '');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await page.context().storageState({ path: 'tests/e2e/.auth/demo.json' });
});
