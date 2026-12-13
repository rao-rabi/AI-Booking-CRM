import { expect, test } from '@playwright/test';

test('Ctrl+K finds a patient and Enter opens their record', async ({ page }) => {
  // The shortcut works once the page's script has loaded.
  await page.goto('/dashboard', { waitUntil: 'networkidle' });
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox').fill('Sarah');
  await expect(page.getByRole('option', { name: /Sarah Mitchell/ })).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Sarah Mitchell' })).toBeVisible();
});

test('a task by name opens the new appointment form', async ({ page }) => {
  await page.goto('/dashboard', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /search patients and tasks/i }).click();
  await page.getByRole('combobox').fill('new appointment');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/schedule\?new=1/);
  await expect(page.getByRole('dialog')).toBeVisible();
});
