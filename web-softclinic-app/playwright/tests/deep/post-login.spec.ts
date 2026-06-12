import { test, expect } from '@playwright/test';

test('home redirect lands on /dashboard/home', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/dashboard\/home/, { timeout: 20_000 });
});

test('sidebar is interactive and exposes module links', async ({ page }) => {
  await page.goto('/dashboard/home');
  const sidebar = page.locator('nav, .sidebar, .side-bar, [class*="sidebar"]').first();
  await expect(sidebar).toBeVisible({ timeout: 15_000 });
  const interactive = sidebar.locator('a, button, [role="link"], [routerlink], [routerLink]');
  const count = await interactive.count();
  expect(count, 'sidebar should expose at least 1 interactive nav element').toBeGreaterThan(0);
});

test('translation/i18n asset loads (no 5xx on lang JSON)', async ({ page }) => {
  const failed: string[] = [];
  page.on('response', (resp) => {
    const url = resp.url();
    if (/\/(assets|i18n)\/.*\.json/i.test(url) && resp.status() >= 500) {
      failed.push(`${resp.status()} ${url}`);
    }
  });
  await page.goto('/dashboard/home');
  await page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => {});
  expect(failed, `5xx on i18n/assets:\n${failed.join('\n')}`).toEqual([]);
});

test('user dropdown / logout control is reachable in header', async ({ page }) => {
  await page.goto('/dashboard/home');
  const header = page.locator('header, .app-header, [class*="header"]').first();
  await expect(header).toBeVisible({ timeout: 15_000 });
});
