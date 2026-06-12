import { test, expect } from '@playwright/test';


test('renders without redirect and without HTTP errors on XHRs', async ({ page }) => {
  const failed: string[] = [];
  page.on('response', (resp) => {
    if (resp.url().includes('/api/') && resp.status() >= 500) {
      failed.push(`${resp.status()} ${resp.url()}`);
    }
  });

  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });
  await page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => {});

  expect(failed, `5xx responses on dashboard load:\n${failed.join('\n')}`).toEqual([]);
});


test('sidebar nav is present', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(
    page.locator('nav, .sidebar, .side-bar, [class*="sidebar"]').first()
  ).toBeVisible({ timeout: 15_000 });
});
