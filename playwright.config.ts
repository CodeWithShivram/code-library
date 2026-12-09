import { defineConfig } from '@playwright/test';

const websiteBase = (process.env.CODELIBRARY_BASE_PATH?.trim() || '/').replace(/\/$/, '');

export default defineConfig({
  testDir: './tests/e2e',
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    browserName: 'chromium',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'npm run preview:web -- --host 127.0.0.1 --port 14321',
      url: `http://127.0.0.1:14321${websiteBase}/`,
      timeout: 60_000,
      reuseExistingServer: false,
    },
    {
      command: 'npm run preview:admin -- --host 127.0.0.1 --port 14173',
      url: 'http://127.0.0.1:14173',
      env: { CODELIBRARY_ADMIN_PREVIEW_API_PORT: '18787' },
      timeout: 60_000,
      reuseExistingServer: false,
    },
    {
      command:
        'npm run dev:api -- --ip 127.0.0.1 --port 18787 --persist-to ../../.cache/playwright-worker',
      url: 'http://127.0.0.1:18787/health',
      timeout: 90_000,
      reuseExistingServer: false,
      env: { WRANGLER_SEND_METRICS: 'false', CI: 'true' },
    },
  ],
});
