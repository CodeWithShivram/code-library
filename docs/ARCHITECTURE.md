# Architecture

The static Astro foundation at `apps/web` builds a sample page and Pagefind
index. The React workspace at `apps/admin` renders a local shell with placeholder
routes. The local Hono Worker at `apps/api` exposes health and version endpoints.
Its Worker entry point delegates to an independently testable application.
Environment validation and HTTP middleware run before the routes. See [API](API.md).
The following responsibilities and flows describe the target architecture.

| Location | Responsibility |
| --- | --- |
| `apps/web` | Astro, TypeScript, and Tailwind CSS. Render published Markdown with Astro and Remark, highlight code with Shiki, and build a Pagefind index from generated HTML. |
| `apps/admin` | React, Vite, TypeScript, Tailwind CSS, and Monaco Editor. Render editing and publishing screens and call the admin API. |
| `apps/api` | Cloudflare Worker for auth, draft CRUD, publishing, and deployment reconciliation. Bind D1 and use Octokit server-side. |
| `packages/shared` | Browser-safe ESM with Zod schemas, inferred types, and constants. Web uses branding and a description schema, admin uses branding, and the Worker uses API types and defaults. |
| `packages/config` | Shared TypeScript base and reusable ESLint and Prettier configurations. Astro keeps its framework-specific strict preset. |
| `content/topics`, `content/subtopics`, `content/problems` | Only approved Markdown meant for public release. |
| `docs`, `scripts`, `tests`, `.github/workflows` | Project records, repo tooling, cross-workspace checks, and GitHub Actions CI/CD. |

Use one root npm lockfile. Shared package exports resolve to TypeScript sources
in app builds, development, and tests. The shared build also emits JavaScript
and declarations in its own ignored `dist/`. GitHub Pages serves the static web build. Cloudflare
Pages serves the admin SPA. For a free provider hostname and first-party session
cookies, route production admin `/api/*` through a thin same-origin Pages
Function to a Worker service binding. Keep the Worker off public routes. Scope
the proxy to admin API routes. Prove binding, OAuth redirects, preview
isolation, and quota impact before approving deployment.
[Cloudflare Pages service bindings](https://developers.cloudflare.com/pages/functions/bindings/#service-bindings)

## Data ownership

D1 stores private drafts and revisions, sessions, publish jobs, deployment
outcomes, and audit metadata. Git is the version history for approved public
content. The Pages artifact represents the last successfully deployed Git
revision. The public build reads only the approved content directories and
never connects to D1 or the admin Worker. Pagefind indexes only public pages.
Once approved content reaches GitHub, it is public even if deployment fails.

## Publishing

1. An authenticated admin confirms a specific draft revision. Revalidate all
   affected records, references, paths, public fields, and deletions. Record an
   idempotent publish job in D1 and serialize jobs for the target branch.
2. Serialize only the approved revision as Markdown. Write all changes for a
   release in one Git commit. Use a non-force ref update against the expected
   branch head. If the branch moved, reload and revalidate before retrying.
   Record the commit SHA. On ambiguous write failures, reconcile the Git ref
   and job identifier before issuing another write.
3. GitHub Actions builds and validates the full content set and Pagefind
   artifact for that commit. Deploy only a complete successful build. Serialize
   production deployments and reject stale candidates before promotion.
4. Reconcile the matching commit, workflow run, and deployment result via
   bounded server-side polling with backoff. Ignore stale events or results.
   Transient lookup failures leave the job pending for reconciliation.

| State | Meaning |
| --- | --- |
| `draft` | Private revision or failed pre-commit attempt with an error available to the admin. |
| `publishing` | A specific revision was approved and its Git write or deployment outcome is still pending. |
| `published` | GitHub Pages deployment succeeded for the matching release. |
| `deployment-failed` | The approved Git revision exists, but its deployment definitively failed. The last successful site stays live. |

Keep draft revisions separate from the live release pointer. A failed release
or a newer draft cannot hide the previous live version. Retry deployment of
the same commit when appropriate. For rollback, confirm and validate a new
commit restoring approved content from a known-good revision. Advance the live
pointer only after that deployment succeeds.
