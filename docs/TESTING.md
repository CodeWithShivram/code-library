# Testing

Today, run `npm run check --workspace=@code-library/web`, `npm run build`,
and `git diff --check HEAD` from the root. The Astro build indexes its sample
content with Pagefind. The root `check` and `test` commands allow
workspaces with no matching script, so their exit status alone does not
establish test coverage.

Run `npm run check --workspace=@code-library/admin` and
`npm run test --workspace=@code-library/admin` for the admin foundation.
Vitest and React Testing Library exercise route changes, focus, placeholder
state, the error boundary, and the public environment configuration in jsdom.

Use `npm run check:api`, `npm run test:api`, and `npm run build:api` to
verify the local Worker. The suite exercises the configured Worker entry
point and isolated Hono fixtures using the official Cloudflare Vitest plugin.
It requires no credentials, D1 database, or live service.

At the Phase 1 audit, `npm run check` passed for both active workspaces and
`npm run test` ran 10 admin tests. No Worker or shared suites ran.
`npm run lint`, `npm run format:check`, and `npm run test:e2e` are pending
Step 1.8. Local headless Chrome smoke checks covered mobile web search and
admin navigation. They were run separately from the planned Playwright suite.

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
