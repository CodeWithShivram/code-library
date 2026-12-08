# Handoff

## Current baseline

- Phase 1, Step 1.7 adds the local `@code-library/api` Worker alongside
  `@code-library/admin` and `@code-library/web`. Shared packages, content,
  root tests, and workflows remain directory placeholders.
- The verified environment uses Node.js 26.13.1, npm 11.20.0, and Astro
  7.4.14 from the root lockfile. The current Node engine requirement is
  `>=22.23.4`. Keep dependencies and the toolchain stable until compatibility
  is tested for the next approved step.
- The production build generates the verification page and Pagefind bundle in
  `apps/web/dist/`. Use the [deployment settings](DEPLOYMENT.md) for GitHub
  Pages paths and SEO URLs. The search UI and production content are pending.

## Web build dependencies

All are pinned in the web workspace, with one root lockfile.

| Dependency | Version |
| --- | --- |
| `tailwindcss`, `@tailwindcss/vite` | 4.3.5 |
| `@astrojs/check` | 0.9.12 |
| `typescript` | 6.0.3 |
| `pagefind` | 1.6.0 |
| `@astrojs/sitemap` | 3.7.7 |
| `@astrojs/markdown-remark` | 7.3.10 |
| `rehype-sanitize` | 6.0.0 |

## Admin dependencies

| Dependency | Version |
| --- | --- |
| `react`, `react-dom` | 19.3.1 |
| `react-router` | 8.5.3 |
| `@tanstack/react-query` | 5.108.7 |
| `lucide-react` | 1.89.0 |
| `vite` | 8.4.1 |
| `@vitejs/plugin-react` | 6.3.1 |
| `typescript` | 6.0.3 |
| `tailwindcss`, `@tailwindcss/vite` | 4.3.5 |
| `@types/react` | 19.3.3 |
| `@types/react-dom` | 19.3.0 |
| `vitest` | 5.1.2 |
| `@testing-library/dom` | 10.4.2 |
| `@testing-library/react` | 16.3.3 |
| `@testing-library/jest-dom` | 8.0.0 |
| `jsdom` | 31.0.1 |

## Verification

- `npm ls --workspaces --depth=0`, Astro Check (zero diagnostics),
  `npm run build:web`, `npm run build`, and `git diff --check HEAD` passed.
- Headless Chrome loaded the Tailwind build at `/` and `/repository/` and
  verified skip-link focus and distinct light and dark Shiki colors. Pagefind
  found Prefix sums with all four filters, omitted the skip link from indexed
  text, and returned the correct base path. The subpath build emitted the
  matching canonical URL and sitemap. The local Astro dev server returned
  HTTP 200 in background mode and was stopped after verification.
- A Markdown renderer check confirmed that raw HTML and unsafe link
  protocols were removed.
- Checked all 12 required files, local documentation links, the 17-phase
  roadmap, requirement references, publication states, and environment
  placeholders. The credential pattern scan found no matches in the
  inspected source and documentation.
- Step 1.6 admin TypeScript checks passed. Vitest passed all 10 tests after
  the local worker was allowed to start. Workspace and combined production
  builds passed and the web build still generates Pagefind.
- Headless Chrome verified desktop light-mode navigation, direct loading of
  `/problems/new`, and mobile dark-mode navigation, including Escape and
  focus restoration. The test served the local build with an SPA fallback.
- Local `main` tracks `origin/main` at the GitHub repository
  `CodeWithShivram/code-library`. The remote branch points to the original
  Astro commit `3b51e3a`. The approved migration (`b115507`) and web
  foundation (`e548662`) are local commits. The documentation, admin,
  and Worker foundations each have a separate local commit.

## Phase 1 release audit

- `npm ls --workspaces --depth=0`, `npm run check`, `npm run test`,
  `npm run build`, and `git diff --check HEAD` passed. Astro reported zero
  diagnostics and Vitest passed all 10 admin tests. Missing scripts blocked
  lint, formatting validation, and Playwright. The API and shared workspaces
  could not be verified.
- A clean `npm ci` and build passed in a temporary copy. The
  `/code-library-audit/` build emitted the expected asset paths, canonical
  URL, sitemap, syntax highlighting, and Pagefind index. Two separate
  headless Chrome checks passed at a mobile viewport.
- `npm audit` reported zero known vulnerabilities. The audit found no
  credential patterns, private draft content, or generated artifacts in
  the three committed revisions or current index. The sample environment
  files contain placeholders.
- GitHub `main` was verified at `3b51e3a`. No release commit or push was
  made. Phase 1 remains open until Steps 1.7 and 1.8 and the release checks
  pass.

## Step 1.7 recovery and verification

- [API](API.md) records the installed versions, startup commands, and response
  contracts. The Worker integrates into the root build, check, and test
  commands. Its build uses Wrangler dry-run.
- The Workers runtime suite passed all 22 tests. The existing admin suite
  passed all 10 tests. The live local Worker returned HTTP 200 for both health
  endpoints and the version endpoint, and HTTP 404 with `NOT_FOUND` for an
  unknown route. The test server was stopped after verification.
- The owner confirmed revocation of the exposed GitHub OAuth client secret.
  Local comparison confirmed that the extra line in the root environment
  example contained the same revoked credential. The duplicate was removed
  and the named secret field is empty. A prior local Git snapshot still
  contains the revoked value. The working tree, staged snapshots, and branch
  history passed the credential scan.
- At the local commit gate, `npm run check`, `npm run test`, and
  `npm run build` passed across the applicable workspaces. The test total
  was 32, and the API build used Wrangler dry-run.

## Open items

- Proceed to Step 1.8 for shared contracts and testing infrastructure.
  Keep the Phase 1 release gate open until Step 1.8 and a final audit pass.
- The admin API client, server-side authentication, content workflows, and
  configuration of Cloudflare Pages remain planned.
- Validate the free-tier hostnames, Pages-to-Worker binding, GitHub App
  permissions, and branch policy in the relevant approved steps.
- In roadmap phase 3, agree on the shared Zod schemas and Markdown round-trip
  grammar. Preserve the distinction between draft records and public content.
