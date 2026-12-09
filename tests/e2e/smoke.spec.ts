import {
  apiErrorResponseSchema,
  healthResponseSchema,
  versionResponseSchema,
} from '@code-library/shared/api';
import { APPLICATION_NAME } from '@code-library/shared/constants';
import { expect, test } from '@playwright/test';

const web = 'http://127.0.0.1:14321';
const admin = 'http://127.0.0.1:14173';
const api = 'http://127.0.0.1:18787';

test.describe('web browser', () => {
  test('renders the production homepage with the Markdown catalog', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    expect((await page.goto(web))?.status()).toBe(200);
    await expect(page.getByRole('heading', { name: APPLICATION_NAME, exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Problem catalog' })).toBeVisible();
    await expect(
      page.getByText('2 topics · 8 subtopics · 12 problems · 36 solutions'),
    ).toBeVisible();
    await expect(page.getByRole('listitem')).toHaveCount(12);
    await expect(page.getByText('Two Sum', { exact: true })).toBeVisible();
    await expect(page.getByText('Factorial', { exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('does not overflow the page at a 360 pixel viewport', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 760 });
    await page.goto(web);
    await expect(page.getByRole('heading', { name: APPLICATION_NAME, exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
  });
});

test.describe('admin browser', () => {
  test('renders truthful dashboard data and navigates to topics', async ({ page }) => {
    await page.goto(admin);
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await expect(page.getByText(/statistics are unavailable/i)).toBeVisible();
    const navigation = page.getByRole('navigation', { name: 'Admin navigation' });
    await expect(navigation).toBeVisible();
    await navigation.getByRole('link', { name: 'Topics', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Topics', exact: true })).toBeVisible();
  });

  test('handles direct login and unknown routes', async ({ page }) => {
    await page.goto(admin + '/login');
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    await expect(page.getByText(/GitHub sign-in is unavailable/)).toBeVisible();
    await expect(page.getByRole('textbox')).toHaveCount(0);
    await page.goto(admin + '/missing-route');
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  });

  test('opens mobile navigation and closes it after selecting a route', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 760 });
    await page.goto(admin);
    const toggle = page.getByRole('button', { name: 'Open navigation' });
    const navigation = page.getByRole('navigation', { name: 'Admin navigation' });
    await expect(navigation).toBeHidden();
    await toggle.click();
    await expect(navigation).toBeVisible();
    await navigation.getByRole('link', { name: 'Settings' }).click();
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(navigation).toBeHidden();
  });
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
