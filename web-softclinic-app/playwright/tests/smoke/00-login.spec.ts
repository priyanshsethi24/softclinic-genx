import { test, expect } from '@playwright/test';


test('storageState landed us on an authenticated route', async ({ page }) => {
  await page.goto('/');
  await expect(page).not.toHaveURL(/\/login/, { timeout: 15_000 });
});

test('reloading does not bounce back to /login', async ({ page }) => {
  await page.goto('/dashboard');
  await page.reload();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 15_000 });
});
