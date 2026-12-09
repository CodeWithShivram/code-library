# Testing

## Local checks

Run `npm ci` from the root. Use `npm run check`, `npm run test`,
`npm run lint`, `npm run format:check`, `npm run build`, and
`git diff --check HEAD`. Use `npm run format` to apply formatting. The
format scripts cover app, package, and test source and tooling. The shared
Prettier configuration also supports Markdown and YAML. The scripts leave
documentation and embedded code examples outside the automated formatting scope.

| Suite | Command | Current coverage |
| --- | --- | --- |
| Shared | `npm run test:shared` | IDs, slugs, limits, content, exact code preservation, private and public boundaries, and API schemas |
| API | `npm run test:api` | Worker entry point and isolated Hono fixtures in the official Cloudflare Vitest runtime |
| Admin | `npm run test --workspace=@code-library/admin` | Routes, focus, placeholder state, error boundary, and public environment configuration in jsdom |
| Smoke | `npm run test:e2e` | Public content and syntax highlighting, mobile layout, admin navigation and placeholders, and live HTTP response schemas |

Install Playwright Chromium with `npm exec -- playwright install chromium`.
The smoke command builds first, then Playwright manages local web and admin
previews on ports 14321 and 14173 and a local Worker on port 18787. All three
bind to loopback. The Worker uses separate ignored test state. Playwright
collects failure screenshots and traces and writes an HTML report. Open it
with `npm exec -- playwright show-report`. These tests require no OAuth
credentials, D1 database, or live service.

## Planned coverage

| Layer | Planned coverage |
| --- | --- |
| Vitest unit tests | Schema boundaries, slug/ID rules, duplicate matching, Markdown round trips and sanitization, generated paths, and deployment state transitions. |
| Integration tests | Worker with local D1 and mocked GitHub/OAuth, session lifecycle, rejected accounts, CSRF and Origin checks, upload limits, foreign keys, publish retries, Git conflicts, and stale or failed deployments. |
| Playwright | Static navigation, theme, responsive layout, keyboard access, code copy, search and filters. Admin login via fixtures, CRUD, bulk import, preview, publish status, and rollback. |
| Artifact and release checks | Check links, metadata, sitemap, robots.txt, and Pagefind under the Pages base path. Scan public HTML and search indexes for seeded private markers. Verify failed builds leave the last artifact live. |

Use synthetic fixtures, temporary storage, and mocked integrations in CI.
Keep live credentials out of tests. Require a failing regression test for
bugs in authorization, publication, or draft isolation. Authenticate real
provider smoke tests only in an approved environment and verify invalid
access and preview isolation as well as the successful paths.
