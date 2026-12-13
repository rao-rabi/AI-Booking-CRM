import { expect, test } from '@playwright/test';

test('a freed slot is filled from the waiting list in one click', async ({ page }) => {
  await page.goto('/waiting-list');
  const book = page.getByRole('button', { name: /into this slot/ }).first();
  const label = await book.getAttribute('aria-label');
  const name = label!.replace(/^Book (.+) into this slot$/, '$1');
  const waiting = page.getByRole('region', { name: 'Waiting for an earlier appointment' });
  await expect(waiting.getByText(name, { exact: true })).toBeVisible();
  await book.click();
  await expect(waiting.getByText(name, { exact: true })).toHaveCount(0);
});
