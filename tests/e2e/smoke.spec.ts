import {
  apiErrorResponseSchema,
  healthResponseSchema,
  versionResponseSchema,
} from '@code-library/shared/api';
import { expect, test } from '@playwright/test';

const admin = 'http://127.0.0.1:14173';
const api = 'http://127.0.0.1:18787';

test('protects the admin browser route and same-origin catalog API', async ({ page, request }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto(admin + '/problems');
  await expect(page).toHaveURL(admin + '/login');
  await expect(page.getByRole('heading', { name: 'CodeLibrary Admin' })).toBeVisible();
  await expect(page.getByRole('textbox')).toHaveCount(0);
  expect((await request.get(admin + '/api/admin/catalog')).status()).toBe(401);
});

for (const path of ['/health', '/api/v1/health']) {
  test(`HTTP ${path} satisfies the shared health contract`, async ({ request }) => {
    const response = await request.get(api + path);
    expect(response.status()).toBe(200);
    const body = healthResponseSchema.parse(await response.json());
    expect(body.success).toBe(true);
    expect(response.headers()['x-request-id']).toBe(body.requestId);
  });
}

test('HTTP version satisfies the shared version contract', async ({ request }) => {
  const response = await request.get(api + '/api/v1/version');
  expect(response.status()).toBe(200);
  const body = versionResponseSchema.parse(await response.json());
  expect(body.success).toBe(true);
  expect(response.headers()['x-request-id']).toBe(body.requestId);
});

test('HTTP unknown endpoint satisfies the shared error contract', async ({ request }) => {
  const response = await request.get(api + '/missing-route');
  expect(response.status()).toBe(404);
  const body = apiErrorResponseSchema.parse(await response.json());
  expect(body.error.code).toBe('NOT_FOUND');
  expect(response.headers()['x-request-id']).toBe(body.requestId);
});
