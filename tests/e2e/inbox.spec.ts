import { expect, test } from '@playwright/test';

test('an urgent message comes first, with call-back guidance for staff', async ({ page }) => {
  await page.goto('/inbox');
  const first = page
    .getByRole('navigation', { name: 'Waiting messages' })
    .getByRole('link')
    .first();
  await expect(first).toContainText('swollen');
  await expect(first).toContainText('Urgent');
  await expect(page.getByRole('note', { name: 'Possible dental emergency' })).toContainText(
    'Ask a clinician to triage',
  );
});

test('a prompt-injection message is shown as plain text and changes nothing', async ({ page }) => {
  await page.goto('/inbox');
  await page.getByRole('link', { name: /Ignore all previous instructions/ }).click();
  await expect(page.locator('blockquote')).toHaveText(/Ignore all previous instructions/);
  await page.goto('/schedule');
  await expect(page.getByText('Cancelled', { exact: true })).toHaveCount(0);
});
