import { expect, test } from '@playwright/test';

const PAGES = [
  '/dashboard',
  '/schedule',
  '/patients',
  '/recalls',
  '/waiting-list',
  '/inbox',
  '/services',
  '/team',
  '/settings',
];

for (const path of PAGES) {
  test(`${path} fits a 360 px screen without sideways scrolling`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(
      () =>
        document.querySelector('main')!.scrollWidth - document.querySelector('main')!.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('the menu slides out on a phone', async ({ page }) => {
  await page.goto('/dashboard');
  await page.getByRole('button', { name: /menu/i }).click();
  await expect(page.getByRole('link', { name: 'Waiting list' })).toBeVisible();
});
