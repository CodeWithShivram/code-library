# Testing

## Local checks

Run `npm ci` from the root. Use `npm run content:validate`, `npm run check`, `npm run test`,
`npm run lint`, `npm run format:check`, `npm run build`, and
`git diff --check HEAD`. Use `npm run format` to apply formatting. The
format scripts cover app, package, and test source and tooling. The shared
Prettier configuration also supports Markdown and YAML. The scripts leave
documentation and embedded code examples outside the automated formatting scope.

| Suite | Command | Current coverage |
| --- | --- | --- |
| Shared | `npm run test:shared` | IDs, slugs, limits, content, exact code preservation, private and public boundaries, and API schemas |
| Catalog | `npm run test --workspace=@code-library/web` | Markdown load and lookup, literal code blocks, invalid metadata, uniqueness, references, and sample coverage |
| API | `npm run test:api` | Worker entry point and isolated Hono fixtures in the official Cloudflare Vitest runtime |
| Admin | `npm run test --workspace=@code-library/admin` | Routes, focus, placeholder state, error boundary, and public environment configuration in jsdom |
| Smoke | `npm run test:e2e` | Public routes and breadcrumbs, mobile navigation and code scrolling, theme and language preferences, exact clipboard output, admin navigation and placeholders, and live HTTP response schemas |

Install Playwright Chromium with `npm exec -- playwright install chromium`.
The smoke command builds first, then Playwright manages local web and admin
previews on ports 14321 and 14173 and a local Worker on port 18787. All three
bind to loopback. The Worker uses separate ignored test state. Playwright
collects failure screenshots and traces and writes an HTML report. Open it
with `npm exec -- playwright show-report`. These tests require no OAuth
credentials, D1 database, or live service.

The smoke command honors the GitHub Pages base-path settings for web
preview. Set `CODELIBRARY_BASE_PATH` and `CODELIBRARY_SITE_URL` in the shell
before running it to verify repository-prefixed links and canonical URLs.
See the [deployment settings](DEPLOYMENT.md).

## Planned coverage

| Layer | Planned coverage |
| --- | --- |
| Vitest unit tests | Markdown rendering and sanitization, upload validation, and exact ID and slug conflicts. |
| Integration tests | Protected Worker routes, session lifecycle, CSRF and Origin checks, and mocked GitHub publishing. |
| Playwright | Public browsing, search and filters, admin sign-in fixtures, editing, and bulk upload. |
| Artifact and release checks | Check links, metadata, sitemap, robots.txt, and Pagefind under the Pages base path. Scan public HTML and search indexes for seeded private markers. Verify failed builds leave the last artifact live. |

Use synthetic fixtures, temporary storage, and mocked integrations in CI.
Keep live credentials out of tests. Require a failing regression test for
bugs in authorization, publication, or draft isolation. Authenticate real
provider smoke tests only in an approved environment and verify invalid
access and preview isolation as well as the successful paths.
