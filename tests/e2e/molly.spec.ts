import { expect, test } from '@playwright/test';

// Suggestions need no AI call, so these run without a model key and cost nothing.
test('Molly answers from live data on any screen', async ({ page }) => {
  await page.goto('/waiting-list');
  await page.getByRole('button', { name: 'Ask Molly' }).click();
  const panel = page.getByRole('dialog', { name: 'Ask Molly' });
  await panel.getByRole('button', { name: 'Due a check-up', exact: true }).click();
  await expect(panel.getByText(/\d+ patients? due a check-up/)).toBeVisible();
  await panel.getByRole('link', { name: 'See them all' }).click();
  await expect(page).toHaveURL(/\/patients\?view=recall/);
});

test("on a patient's record, Molly answers about that patient", async ({ page }) => {
  await page.goto('/patients?q=Sarah%20Mitchell');
  await page.getByText('Sarah Mitchell').first().click();
  await page.waitForURL('**/patients/*');
  await page.getByRole('button', { name: 'Ask Molly' }).click();
  const panel = page.getByRole('dialog', { name: 'Ask Molly' });
  await panel.getByRole('button', { name: 'Allergies', exact: true }).click();
  await expect(panel.getByRole('list', { name: 'Allergies' })).toContainText('Penicillin');
});
