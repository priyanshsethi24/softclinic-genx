import { test, expect } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

test('login page renders form fields', async ({ page }) => {
  await page.goto('/login');
  await expect(page.locator('input[formcontrolname="username"]')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('input[formcontrolname="password"]')).toBeVisible();
  await expect(page.locator('button[type="submit"]')).toBeVisible();
});

test('forget-password page renders without 5xx', async ({ page }) => {
  const failed: string[] = [];
  page.on('response', (resp) => {
    if (resp.url().includes('/api/') && resp.status() >= 500) {
      failed.push(`${resp.status()} ${resp.url()}`);
    }
  });
  await page.goto('/forgetpassword');
  await expect(page).toHaveURL(/forgetpassword/i, { timeout: 15_000 });
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
  expect(failed, `5xx on /forgetpassword:\n${failed.join('\n')}`).toEqual([]);
});

test('Registration (license account) page renders without 5xx', async ({ page }) => {
  const failed: string[] = [];
  page.on('response', (resp) => {
    if (resp.url().includes('/api/') && resp.status() >= 500) {
      failed.push(`${resp.status()} ${resp.url()}`);
    }
  });
  await page.goto('/Registration');
  await expect(page).toHaveURL(/Registration/i, { timeout: 15_000 });
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
  expect(failed, `5xx on /Registration:\n${failed.join('\n')}`).toEqual([]);
});

test('invalid credentials are rejected (no infinite spinner / no 5xx)', async ({ page }) => {
  const failed: string[] = [];
  page.on('response', (resp) => {
    if (resp.url().includes('/api/') && resp.status() >= 500) {
      failed.push(`${resp.status()} ${resp.url()}`);
    }
  });
  await page.goto('/login');
  await page.locator('input[formcontrolname="username"]').fill('not-a-real-user@example.invalid');
  await page.locator('input[formcontrolname="password"]').fill('definitely-wrong-password');
  await page.locator('button[type="submit"]').click();
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
  await expect(page).toHaveURL(/\/login/, { timeout: 10_000 });
  expect(failed, `5xx during failed login:\n${failed.join('\n')}`).toEqual([]);
});
