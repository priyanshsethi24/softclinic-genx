import { test as setup, expect } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

const authFile = path.join(__dirname, '..', '.auth', 'user.json');

setup('authenticate', async ({ page }) => {
  const username = process.env.PW_USERNAME;
  const password = process.env.PW_PASSWORD;
  if (!username || !password) {
    throw new Error(
      'PW_USERNAME and PW_PASSWORD env vars are required. Copy .env.example → .env and set them, or export them in the shell before running.'
    );
  }

  await page.goto('/login');
  await page.locator('input[formcontrolname="username"]').fill(username);
  await page.locator('input[formcontrolname="password"]').fill(password);
  await page.locator('button[type="submit"]').click();

  await page.waitForURL((url) => !url.pathname.endsWith('/login'), { timeout: 30_000 });

  if (page.url().includes('/user/changepassword')) {
    const remindLater = page.getByRole('button', { name: /Remind Me Later/i });
    await expect(remindLater).toBeVisible({ timeout: 10_000 });
    await remindLater.click();
    await page.waitForURL((url) => !url.pathname.includes('/user/changepassword'), {
      timeout: 15_000,
    });
  }

  await expect(page).toHaveURL(/\/(home|dashboard|dashboard2)/, { timeout: 15_000 });

  fs.mkdirSync(path.dirname(authFile), { recursive: true });
  await page.context().storageState({ path: authFile });
});
