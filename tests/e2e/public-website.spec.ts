import { expect, test } from '@playwright/test';
import { getCatalogStats, loadCatalog } from '../../apps/web/src/lib/catalog.server';

const base = (process.env.CODELIBRARY_BASE_PATH?.trim() || '/').replace(/\/$/, '');
const web = `http://127.0.0.1:14321${base}`;
const catalog = await loadCatalog(new URL('../../content/', import.meta.url));
const twoSum = catalog.getProblemBySlug('two-sum');
if (!twoSum) throw new Error('Two Sum is required for the public website smoke tests');

test('shows the homepage and follows the directory link', async ({ page, request }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  expect((await page.goto(`${web}/`))?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Learn. Code. Master.' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  const stats = page.getByRole('definition');
  const { topics, subtopics, problems, solutions } = getCatalogStats(catalog);
  await expect(stats).toHaveText([topics, subtopics, problems, solutions].map(String));
  await expect(page.getByRole('heading', { name: 'Featured problems' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Supported languages' })).toBeVisible();
  await page.getByRole('link', { name: 'Browse Problems' }).click();
  await expect(page).toHaveURL(`${web}/problems/`);
  const directory = page.locator('.problem-list').getByRole('link');
  await expect(directory).toHaveCount(catalog.getProblems().length);
  await expect(directory.filter({ hasText: 'Two Sum' })).toContainText('Data Structures / Arrays');
  await expect(directory.filter({ hasText: 'Two Sum' })).toContainText(
    'JavaScript · Python · Java',
  );
  expect((await request.get(`${web}/pagefind/pagefind.js`)).ok()).toBe(true);
  expect(errors).toEqual([]);
});

test('navigates through a topic, subtopic, and problem breadcrumb', async ({ page }) => {
  await page.goto(`${web}/`);
  await page.getByRole('link', { name: /Data Structures.*5 subtopics/ }).click();
  await expect(page.getByRole('heading', { name: 'Data Structures', exact: true })).toBeVisible();
  await page.getByRole('link', { name: /Arrays.*3 problems/ }).click();
  await expect(page.getByRole('heading', { name: 'Arrays', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /Two Sum/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Factorial/ })).toHaveCount(0);
  await page.getByRole('link', { name: /Two Sum/ }).click();
  await expect(page).toHaveURL(`${web}/problems/two-sum/`);
  await page
    .getByRole('navigation', { name: 'Breadcrumb' })
    .getByRole('link', { name: 'Arrays' })
    .click();
  await expect(page).toHaveURL(`${web}/topics/data-structures/arrays/`);
});

test('renders problem details, highlighted code, and neighboring problems', async ({ page }) => {
  await page.goto(`${web}/problems/two-sum/`);
  await expect(page.getByRole('heading', { name: 'Two Sum', exact: true })).toBeVisible();
  await expect(page.getByText('target', { exact: true }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Example 2' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Constraints' })).toBeVisible();
  const solution = page.getByRole('tabpanel', { name: 'JavaScript' });
  await expect(solution.getByRole('heading', { name: 'Explanation' })).toBeVisible();
  await expect(solution.getByText('Time complexity')).toBeVisible();
  await expect(solution.getByText('Space complexity')).toBeVisible();
  await expect(solution.locator('pre span[style*="--shiki-dark"]').first()).toBeVisible();
  const paging = page.getByRole('navigation', { name: 'Problem navigation' });
  await expect(
    paging.getByRole('link', { name: /Previous problem.*Reverse Linked List/ }),
  ).toBeVisible();
  await paging.getByRole('link', { name: /Next problem.*Valid Anagram/ }).click();
  await expect(page.getByRole('heading', { name: 'Valid Anagram', exact: true })).toBeVisible();
});

test('switches languages by keyboard and remembers the choice on another problem', async ({
  page,
}) => {
  await page.goto(`${web}/problems/two-sum/`);
  const javascript = page.getByRole('tab', { name: 'JavaScript' });
  const python = page.getByRole('tab', { name: 'Python' });
  await expect(javascript).toHaveAttribute('aria-selected', 'true');
  await javascript.focus();
  await javascript.press('ArrowRight');
  await expect(python).toBeFocused();
  await expect(python).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', { name: 'Python' })).toBeVisible();
  await expect(page.getByRole('tabpanel', { name: 'JavaScript' })).toBeHidden();
  await page.getByRole('link', { name: /Next problem/ }).click();
  await expect(page.getByRole('tab', { name: 'Python' })).toHaveAttribute('aria-selected', 'true');
  await page.reload();
  await expect(page.getByRole('tab', { name: 'Python' })).toHaveAttribute('aria-selected', 'true');
});

test('copies the selected solution source exactly as stored in the catalog', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    const writeText = navigator.clipboard.writeText.bind(navigator.clipboard);
    navigator.clipboard.writeText = (source) => {
      document.documentElement.dataset.clipboardSource = source;
      return writeText(source);
    };
  });
  await page.goto(`${web}/problems/two-sum/`);
  await page.getByRole('tab', { name: 'Python' }).click();
  const solution = page.getByRole('tabpanel', { name: 'Python' });
  await solution.getByRole('button', { name: 'Copy code' }).click();
  await expect(solution.getByRole('status')).toHaveText('Copied');
  const expected = twoSum.solutions.find(({ language }) => language === 'python')?.sourceCode;
  expect(expected).toBeTruthy();
  expect(await page.locator('html').getAttribute('data-clipboard-source')).toBe(expected);
  const systemClipboard = await page.evaluate(() => navigator.clipboard.readText());
  // Chromium uses native CRLF line endings for plain-text clipboard entries on Windows.
  expect(systemClipboard.replaceAll('\r\n', '\n')).toBe(expected);
});

test('starts with the system theme and persists an explicit choice', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(`${web}/`);
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
  await page.getByRole('link', { name: 'Browse Problems' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible();
});

test('keeps navigation and code usable at mobile and tablet widths', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto(`${web}/problems/two-sum/`);
  const sidebar = page.getByRole('navigation', { name: 'Topic navigation' });
  await expect(sidebar).toHaveCount(0);
  await page.getByText('Browse topics', { exact: true }).filter({ visible: true }).click();
  await expect(sidebar.getByRole('link', { name: 'Arrays', exact: true })).toBeVisible();
  await page.getByRole('tab', { name: 'Java', exact: true }).click();
  const code = page.getByRole('region', { name: 'Java code' });
  expect(await code.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  for (const width of [360, 768]) {
    await page.setViewportSize({ width, height: 760 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
});

test('serves every catalog route with base-aware links and optional canonical metadata', async ({
  request,
  page,
}) => {
  const routes = [
    '/topics/',
    ...catalog
      .getTopics()
      .flatMap((topic) => [
        `/topics/${topic.slug}/`,
        ...catalog
          .getSubtopicsByTopic(topic.id)
          .map((subtopic) => `/topics/${topic.slug}/${subtopic.slug}/`),
      ]),
    ...catalog.getProblems().map((problem) => `/problems/${problem.slug}/`),
  ];
  for (const route of routes) {
    expect((await request.get(web + route)).status(), route).toBe(200);
  }
  await page.goto(`${web}/problems/two-sum/`);
  const links = await page
    .locator('a[href^="/"]')
    .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href')));
  expect(links.every((href) => href?.startsWith(`${base}/`))).toBe(true);
  if (process.env.CODELIBRARY_SITE_URL) {
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new URL(`${base}/problems/two-sum/`, process.env.CODELIBRARY_SITE_URL).href,
    );
  }
});
