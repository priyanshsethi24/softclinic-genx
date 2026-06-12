import { test, expect } from '@playwright/test';

test('version.json is reachable and exposes a build version', async ({ request }) => {
  const resp = await request.get('/version.json', { failOnStatusCode: false });
  expect(resp.status(), `version.json status ${resp.status()}`).toBe(200);
  const body = await resp.json().catch(() => null);
  expect(body, 'version.json should be valid JSON').not.toBeNull();
  expect(JSON.stringify(body)).toMatch(/version|build/i);
});

test('environments/env.js loads (anonymous static asset, contains baseUrl)', async ({ request }) => {
  const resp = await request.get('/environments/env.js', { failOnStatusCode: false });
  expect(resp.status(), `environments/env.js status ${resp.status()}`).toBe(200);
  const body = await resp.text();
  expect(body, 'env.js should declare baseUrl').toMatch(/baseUrl/);
});

test('top-level static assets respond < 500', async ({ request }) => {
  const targets = ['/', '/login', '/index.html', '/favicon.ico'];
  for (const t of targets) {
    const resp = await request.get(t, { failOnStatusCode: false });
    expect(resp.status(), `${t} returned ${resp.status()}`).toBeLessThan(500);
  }
});
