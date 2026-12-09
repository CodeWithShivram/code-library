# Implementation plan

Each row defines the objective, implementation tasks, dependencies, acceptance
criteria, tests, and current status. Dependencies refer to phase numbers.
Advance only after approval and record verification in the [handoff](HANDOFF.md).
Requirements IDs come from [requirements](REQUIREMENTS.md).

## Phase 1, Step 1.5

The public website foundation is implemented and verified locally. It builds
the static verification page, Tailwind CSS, Shiki code highlighting, and the
Pagefind index. The production origin enables canonical URLs and the sitemap.
The build, Astro Check, local dev server, and headless browser checks at `/`
and `/repository/` passed. The foundation is committed locally as `e548662`.
The full public UI and search interface remain in phases 5–7.

## Phase 1, Step 1.6

The React admin foundation adds a responsive shell, placeholder routes, public
environment validation, a TanStack Query provider, and an error boundary.
The admin workspace checks and builds alongside the public website. All ten
admin tests and local desktop and mobile browser checks passed. The admin
foundation has a separate local commit.
Authentication, content management, and deployment remain later steps.

## Phase 1, Step 1.7

The local Worker foundation exposes health and version endpoints. Local HTTP
checks returned 200 for those routes and 404 for an unknown route. The
Cloudflare Workers integration suite passed 22 tests. Step 1.7 is complete
locally with the verified Worker foundation in its own commit. The API has
no database or private endpoints.
## Phase 1, Step 1.8

Shared content and API contracts are implemented and consumed by web, admin,
and Worker. The root scripts run TypeScript, Vitest, ESLint, Prettier, builds,
and local Playwright checks. Validation passed with 25 shared unit tests,
22 Worker runtime tests, 10 admin component tests, 5 Chromium browser tests,
and 4 Worker HTTP smoke tests. A clean root lockfile install reproduced the
type checks and builds. Step 1.8 is complete in `e972aa0`.

## Phase 1 release audit

| Milestone | Audit status |
| --- | --- |
| Project layout, Git and Astro initialization, and toolchain | Verified. Node.js 26.13.1 and npm 11.20.0 installed all five workspaces from the root lockfile in a separate copy. |
| Monorepo migration and public foundation | Verified in local commits `b115507` and `e548662`. Astro built at the root and with a GitHub Pages-style base path. |
| Project documentation | Reviewed and committed locally. The existing requirements and architecture provide the inputs for Phase 2 review. |
| Admin foundation | Builds, type-checks, and passes 10 tests. Committed locally. |
| Worker foundation | Step 1.7 implemented, verified, and committed locally. |
| Shared contracts and testing infrastructure | Step 1.8 verified locally. All 66 tests passed, including browser and HTTP smoke coverage. |
| Clean installation and builds | Step 1.9 passed. A clean, engine-strict install reproduced shared JavaScript and declarations, the Astro site and Pagefind index, the admin SPA, and the Worker dry-run bundle. |
| Quality and security | Step 1.9 passed. All 66 unique tests, checks, lint, formatting, and credential scans passed. Both npm audits reported zero known vulnerabilities. |
| Documentation | Step 1.9 passed. The reviewed documents describe the local foundations and planned features. All 32 internal documentation links and their anchors resolved. |
| GitHub and release | The local Phase 1 audit passed on 2026-12-09. GitHub `main` matched the local tracking ref at `3b51e3a`. Push approval and Linux execution remain pending. |

Reuse [requirements](REQUIREMENTS.md) and [architecture](ARCHITECTURE.md) for
Phase 2 acceptance review. Carry the verified shared schemas and tests into
Phase 3. See the [content schema](CONTENT_SCHEMA.md).
After the baseline passes, implement the published content model and
validation path for topics, subtopics, problems, and language solutions.

## Phase roadmap

| Phase and objective | Implementation tasks | Depends on | Acceptance criteria | Testing | Status |
| --- | --- | --- | --- | --- | --- |
| 1. Project initialization | Move Astro into `apps/web`, configure npm workspaces, and establish layout | — | npm resolves the web workspace and root build produces static output | Build and whitespace check | Verified and committed locally as `b115507`. |
| 2. Requirements and architecture | Define scope, architecture, schemas, security, tests, deployment, and decisions | 1 | Required docs agree and distinguish current state from the target | File, link, consistency, build, whitespace, and secret checks | Foundation documentation reviewed and committed locally. Reuse it in Phase 2 review. |
| 3. Shared packages and validation | Add strict TypeScript and Zod schemas with draft and public boundaries | 2 and approval | Shared workspace resolves, and schemas enforce the documented field rules | Typecheck, Vitest valid and invalid inputs | Step 1.8 delivered the baseline contracts. Phase 3 review is pending. |
| 4. Content management and models | Implement Markdown parsing and serialization, D1 migrations and repositories, and fixture content | 3 | Markdown round-trips and storage rejects duplicate identities and invalid references | Vitest fixtures and local D1 integration | Not started |
| 5. Public website UI | Build homepage, navigation, themes, and responsive and accessible layouts | 4 | Topics and subtopics are browsable without an account (PUB-01, PUB-04) | Playwright on desktop and mobile, keyboard checks | Not started |
| 6. Problem and solution pages | Render statements and multiple solutions with Shiki, copy controls, and complexity | 4, 5 | Stable problem pages display validated content and language solutions (PUB-01, PUB-02) | Render fixtures, test copy and escaped code | Not started |
| 7. Search and filtering | Build Pagefind index and add topic, subtopic, difficulty, and tag filters | 5, 6 | Search and filters use only generated public pages (PUB-03) | Search fixtures and private-marker checks | Not started |
| 8. Admin authentication | Implement OAuth, allowlisted identity, sessions, logout, and CSRF protection | 2, 3, 4 | Only the configured account gets an authorized session (ADM-01) | Mocked OAuth, session expiry and revocation, CSRF | Not started |
| 9. Admin backend and CRUD | Implement Worker routes and guarded D1 draft operations | 4, 8 | CRUD enforces validation, references, and deletion rules (ADM-02, ADM-05) | Local D1 API and authorization tests | Not started |
| 10. Admin dashboard | Add admin UI, content counts, and CRUD screens | 8, 9 | Admin can manage content and view counts with clear errors (ADM-01, ADM-02) | Playwright auth, forms, and confirmations | Not started |
| 11. Markdown and code editors | Integrate Monaco, Markdown editing, and sanitized live preview | 6, 10 | Admin can edit and preview multiple solutions safely (ADM-03) | Preview parity, keyboard, and sanitization tests | Not started |
| 12. Bulk upload and duplicates | Parse bounded uploads, detect conflicts, and report per-file results | 4, 9, 11 | Valid files can be reviewed as drafts and conflicts are actionable (ADM-04) | Oversize, traversal, duplicate and mixed-input fixtures | Not started |
| 13. Publishing workflow | Approve revisions, serialize Markdown, commit through Octokit, and trigger CI | 4, 8, 9 | Only approved content enters Git and retries avoid duplicate writes (PUB-06, ADM-05) | Mock GitHub, concurrency, idempotency, and draft isolation | Not started |
| 14. History, rollback, and deploy tracking | Reconcile by SHA, show history and states, and restore known-good content | 13 | Rollback and new releases use the same validation and deployment path (ADM-05, ADM-06) | Stale results, failed releases, rollback and live-pointer tests | Not started |
| 15. Automated testing and security | Complete Vitest, Playwright, and security regression gates | 5–14 | Critical public, admin, privacy, and authorization paths pass CI tests | Run unit, integration, browser and artifact suites | Not started |
| 16. CI/CD and production deployment | Enable approved free-tier hosting, releases, and recovery | 13–15 and provisioning approval | Successful deploy promotes the approved artifact and failed deploy preserves it (PUB-06) | Rehearse and verify preview isolation, failure and recovery | Not started |
| 17. SEO and performance | Add metadata, canonicals, sitemap, robots.txt, Search Console, and performance checks | 7, 16 | Live routes are indexable and performance meets measured budgets (PUB-05) | Crawl, validate base URLs, and measure mobile performance | Not started |
