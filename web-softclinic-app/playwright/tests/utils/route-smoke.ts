import { test, expect } from '@playwright/test';

export type RouteSmokeOpts = {
  label: string;
  path: string;
  servicePrefix: string;
};

export function makeRouteSmoke(opts: RouteSmokeOpts) {
  test(`${opts.label} route loads without 5xx on ${opts.servicePrefix}`, async ({ page }) => {
    const failed: string[] = [];
    page.on('response', (resp) => {
      if (resp.status() < 500) return;
      if (resp.url().includes(opts.servicePrefix)) {
        failed.push(`${resp.status()} ${resp.url()}`);
      }
    });

    await page.goto(opts.path);
    await expect(page).not.toHaveURL(/\/login(\?|$|\/)/, { timeout: 15_000 });
    await page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => {});

    expect(
      failed,
      `5xx from ${opts.servicePrefix} on ${opts.path}:\n${failed.join('\n')}`
    ).toEqual([]);
  });
}
