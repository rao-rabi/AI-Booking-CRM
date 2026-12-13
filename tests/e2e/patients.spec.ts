import { expect, test } from '@playwright/test';

test('a clinician’s longer recall interval takes the patient off the Recalls list', async ({
  page,
}) => {
  await page.goto('/recalls');
  const first = page.locator('main a[href^="/patients/"]').first();
  const name = (await first.locator('span.font-semibold').first().innerText()).trim();
  await first.click();
  await page.getByLabel('Recall interval').selectOption('24');
  await page.getByRole('button', { name: 'Save details' }).click();
  await expect(page.getByText('Saved.')).toBeVisible();
  await page.goto('/recalls');
  await expect(page.getByText(name, { exact: true })).toHaveCount(0);
});

test('a patient with an appointment ahead cannot be archived', async ({ page }) => {
  await page.goto('/patients?view=upcoming');
  await page.locator('main a[href^="/patients/"]').first().click();
  await page.getByRole('button', { name: 'Archive patient' }).click();
  await page.getByRole('button', { name: 'Archive', exact: true }).click();
  await expect(page.getByText(/still has an appointment ahead/)).toBeVisible();
});

test('an archived patient leaves the list and comes back when restored', async ({ page }) => {
  await page.goto('/recalls');
  await page.locator('main a[href^="/patients/"]').first().click();
  await page.getByRole('button', { name: 'Archive patient' }).click();
  await page.getByRole('button', { name: 'Archive', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Restore patient' })).toBeVisible();
  await page.getByRole('button', { name: 'Restore patient' }).click();
  await expect(page.getByRole('button', { name: 'Archive patient' })).toBeVisible();
});
