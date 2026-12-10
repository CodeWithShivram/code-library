# Handoff

## Current baseline

- Step 1.9 passed the final local Phase 1 audit on Windows on 2026-12-09.
  The audited baseline (`a079104`) was subsequently pushed to GitHub `main`.
  The five workspaces cover the web, admin, Worker, shared contracts, and
  shared tooling. Phase 2 added the initial Markdown catalog locally.
- The verified environment uses Node.js 26.13.1, npm 11.20.0, and Astro
  7.4.14 from the root lockfile. The current Node engine requirement is
  `>=22.23.4`. Keep dependencies and the toolchain stable until compatibility
  is tested for the next approved step.
- The production build generates the catalog homepage and Pagefind bundle in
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

## Earlier foundation verification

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
- Local `main` tracked `origin/main` at the GitHub repository
  `CodeWithShivram/code-library`. At this stage, the remote branch pointed
  to the original Astro commit `3b51e3a`. The approved migration (`b115507`) and web
  foundation (`e548662`) are local commits. The documentation, admin,
  and Worker foundations each have a separate local commit.

## Earlier Phase 1 release audit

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
  made. Steps 1.7 and 1.8 subsequently completed locally. The final release
  audit remains pending.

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

## Step 1.8 verification

- Zod 4.6.7 contracts separate incomplete drafts, publication-ready records,
  published data, and API envelopes. The apps consume shared constants, web
  validates the sample page description, and the Worker uses shared response
  types. Source exports resolve in the app bundlers and tests. The shared
  build emits JavaScript and declarations.
- The TypeScript base permits source imports in consuming workspaces. The
  shared emit rewrites relative TypeScript extensions. The Worker initializes
  shared defaults after importing the constants.
- ESLint and Prettier passed. Vitest 5.1.2 passed 25 shared, 22 Worker, and
  10 admin tests. Playwright 1.65.2 passed 5 Chromium and 4 HTTP tests against
  local servers. That is 66 unique passing tests.
- The root lockfile installed in an isolated copy. Workspace checks and
  builds passed there before any app build output existed. The build produced
  shared declarations and JavaScript, Astro and Pagefind output, the Vite SPA,
  and a dry-run Worker bundle. See [testing](TESTING.md) for commands.
- Environment example secret fields are empty. Secret-safe scans found no
  active credentials in the proposed changes. Local credentials, runtime
  state, and smoke test artifacts are ignored.

## Step 1.9 local release audit

- The audit started from the clean Step 1.8 commit `e972aa0`. Node.js 26.13.1
  and npm 11.20.0 installed the root lockfile from a tracked-source archive
  with `npm ci --no-audit --no-fund --engine-strict`. The clean type check
  and production build passed. npm reported a transitive
  `node-domexception` deprecation and install-script policy notices for
  esbuild and workerd. No dependency versions changed.
- Workspace inventory, shared build and tests, root check, tests, lint,
  format check, build, Playwright, and Git whitespace validation all exited
  zero. Astro Check reported zero diagnostics. The 66 unique tests included
  25 shared, 22 Worker, 10 admin, 5 Chromium, and 4 HTTP smoke tests.
- Chromium verified the public verification page at `/code-library/`, Shiki
  highlighting, mobile layout, and a real Pagefind search. Sitemap and canonical
  URLs used the configured GitHub Pages prefix. The admin SPA rendered the
  desktop and mobile navigation, dashboard and sign-in placeholders, and
  direct not-found route. Both pages had zero unexpected browser errors.
- The local Worker returned HTTP 200 for both health routes and the version
  route, and 404 for `/nonexistent`. Live checks verified shared response
  schemas, matching request IDs, security headers, exact-origin CORS, the
  16 KiB limit, and metadata-only request logs. The runtime suite covers
  streamed body limits and sanitized internal errors.
- Both npm advisory scans reported zero vulnerabilities. The credential
  pattern scan covered tracked source, prospective snapshots and reachable
  history, including the six existing outgoing commits. Only verified
  dummy URL fixtures matched. A separate scan found no credential patterns
  in 29 web and admin production artifacts. The previously exposed OAuth
  credential was revoked per the owner's confirmation.
- Exact import casing, workspace exports, dependency relationships, and
  root script syntax passed static portability checks. The Chromium suite
  ran on Windows. Linux execution remains pending because there was no
  usable local Linux runner.
- The read-only GitHub query returned `3b51e3a901c3f499fa3924b8edfb8124bb722098`
  for `refs/heads/main`, matching the local tracking reference. Push requires
  explicit approval. No deployment or GitHub configuration change occurred.

## Phase 2 content catalog

- Markdown and YAML supply 2 topics, 8 subtopics, 12 original problems, and
  36 JavaScript, Python, and Java solutions. The homepage lists the validated
  records with live counts.
- Astro and the catalog CLI use the same Node-only loader. The shared
  contracts keep filesystem dependencies out of browser and Worker code.
  Use `npm run content:validate` and `npm run content:stats` from the root.
  See the [content schema](CONTENT_SCHEMA.md).
- All 69 Vitest tests passed, including 12 catalog tests for lookups, source
  formatting, invalid metadata, unique IDs and slugs, and parent references.
  The production build generated the Astro homepage and Pagefind index, the
  admin SPA, and a dry-run Worker bundle. All nine Playwright smoke tests
  passed, including the catalog list and counts on the built homepage.
- Later phases cover search and filters, private editing, bulk upload,
  publishing, and free deployment.

## Phase 3 public website

- Astro generates 25 catalog pages: the homepage, problem directory, topic
  index, two topic pages, eight subtopic pages, and twelve problem pages.
  Shared navigation and lists use the catalog loader and configured base path.
- Problem pages render sanitized Markdown and Shiki-highlighted solutions.
  Tabs are keyboard accessible, and theme and language choices persist in
  local storage. The copy button sends the original catalog string to the
  clipboard API. Windows Chromium uses native CRLF for plain-text clipboard
  content. The browser test checks the exact API input and the pasted text.
- Content validation, type checks, lint, formatting, and production builds
  passed. All 70 Vitest tests and 15 Playwright tests passed. The Playwright
  suite passed at both the root and `/code-library/`. All 25 canonical URLs
  and sitemap entries used the configured repository base, and the
  production builds generated a Pagefind index.

## Simple admin panel

Local URLs are `http://127.0.0.1:5173/login` for admin, `http://127.0.0.1:8787/health`
for the Worker, and `http://localhost:4321/` for the public site. Use the
same host and port in the OAuth app homepage and register
`http://127.0.0.1:5173/api/auth/github/callback` as the OAuth callback.

In the ignored `apps/api/.dev.vars`, set `GITHUB_OAUTH_CLIENT_ID`,
`GITHUB_OAUTH_CLIENT_SECRET` and `AUTHORIZED_GITHUB_ACCOUNT_ID` (your numeric
ID). The example lists the variable names. Keep `CONTENT_SOURCE=local`
for development. A local catalog token was generated without displaying it.
On a new machine generate 32 random bytes as 64 hex characters and store them
in `LOCAL_CONTENT_TOKEN` in the same ignored file.

Run `npm run migrate:admin:local` once, then run `npm run dev:catalog`,
`npm run dev:api`, and `npm run dev:admin` in separate terminals. The
catalog service seeds `.cache/admin-content` from the tracked Markdown and
saves edits to that ignored copy. D1 contains only OAuth state and sessions.
After editing `.dev.vars`, restart the Worker to load the new settings.
Local sign-in starts on the configured admin origin so the state cookie
and OAuth callback use the same host. Sign in and try a local
edit or an upload preview. Logout revokes the session.

Local checks passed for the builds, signed-out redirect, and catalog API.
A disposable session verified the template, duplicate preview, CSRF, local
save and delete, stale-revision protection, and logout. Real OAuth and
Publisher App connectivity were verified locally using ignored credentials.
The admin uses the local catalog and GitHub publishing is disabled.

GitHub mode targets `CodeWithShivram/code-library` on `main`. For an approved
read-only connection, use `CONTENT_SOURCE=github` and set `GITHUB_APP_ID`,
`GITHUB_INSTALLATION_ID`, and `GITHUB_APP_PRIVATE_KEY` in the Worker secrets.
The key accepts PKCS#1 or PKCS#8 PEM. In `.dev.vars`, use a quoted value with
literal `\n` escapes between PEM lines. Install the Publisher App only on
the target repository with Contents access. Keep `GITHUB_PUBLISH_ENABLED=false`
until writes receive explicit approval. Publishing then needs Contents write,
an on-screen confirmation, and a matching branch head. A hosted Worker also
needs a real session D1 binding and same-origin HTTPS proxy.

## Public GitHub Pages and Cloudflare admin

The workflow builds and uploads the public Astro artifact on matching
`main` pushes. The local production build verified 25 pages, canonical URLs,
the sitemap, and Pagefind under `/code-library/`. The admin build also
passed locally. The public site is live at
`https://codewithshivram.github.io/code-library/`. See the
[deployment settings](DEPLOYMENT.md).

The admin Pages Function forwards `/api/*` to the private production Worker.
The admin build, Pages Function bundle, Worker dry run, and local proxy cookie
check passed. The approved Pages and D1 resources were created and
`0001_admin_sessions.sql` applied to production D1. Cloudflare assigned
`code-library-admin.pages.dev` to the Pages project. The admin and private
Worker are deployed. The authorized account holder verified production GitHub
sign-in, catalog access, and logout. The Publisher App's Contents read and
write permission was verified for `CodeWithShivram/code-library` only.
Production publishing is enabled for confirmed administrator actions.
An administrator published `contains-duplicate.md` to GitHub `main`.

## AI-assisted problem import

The local admin includes **Import with AI**. Gemini prepares editable
drafts, while the existing catalog preview checks file conflicts and validates
the batch. Local Chromium verification covered DOCX extraction, editable
fixture drafts, duplicate blocking, and rejected signed-out requests. The
admin build, Worker dry run, and 70 workspace tests passed.
Set `GEMINI_API_KEY` in the ignored `apps/api/.dev.vars` file and restart
Wrangler. `GEMINI_MODEL` optionally overrides the default `gemini-3.5-flash-lite`.
Use an AI Studio free-tier project for quota and billing limits.
The live Gemini smoke test returned two schema-valid drafts and six
solutions. Nested array limits are enforced by Zod in the Worker to fit
Gemini's structured-output grammar budget. The production admin route is
`https://code-library-admin.pages.dev/import-ai`. The production Worker
uses its own Gemini secret binding.
Markdown and AI upload previews show the import timestamp in browser-local
`DD-MM-YY HH:mm` format. Saved imports retain that timestamp in Markdown and
show it in the admin Problems list.
