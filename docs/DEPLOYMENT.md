# Deployment

Target services and pipelines are planned. The local production build currently
writes static HTML and the generated `pagefind/` bundle to `apps/web/dist/`.

Set these process environment variables before building the public site.
The root `.env.example` lists placeholders.

| Variable | Value |
| --- | --- |
| `CODELIBRARY_SITE_URL` | Absolute HTTP(S) origin, with no path or credentials. When unset, Astro omits the sitemap and canonical links. |
| `CODELIBRARY_BASE_PATH` | `/` for an origin-root deploy, or a path such as `/repository/` for GitHub Pages project hosting. Defaults to `/`. |

For a local production smoke build, use `$env:CODELIBRARY_SITE_URL = 'https://example.com'`
and `$env:CODELIBRARY_BASE_PATH = '/repository/'` in a test PowerShell session,
then run `npm run build:web`. For development without production settings,
use `npm run dev -- --background` from a session with both variables unset.
Deploy the entire `apps/web/dist/` directory at the configured base. Load the
future search client from `BASE_URL` plus `pagefind/pagefind.js` with a single
slash at the boundary. Pagefind infers the result prefix from that bundle URL.
[Pagefind search configuration](https://pagefind.app/docs/search-config/)

| Target | Planned release |
| --- | --- |
| GitHub Pages | GitHub Actions builds from the root lockfile on approved pushes, validates content and output, and uploads only `apps/web/dist/` as the Pages artifact. Configure project base path, canonical URLs, sitemap, robots.txt, and Pagefind assets together. |
| Cloudflare Pages | Build the admin Vite workspace from the root lockfile. Serve the SPA and same-origin API proxy. Restrict build triggers to relevant changes and keep previews away from production bindings and OAuth callbacks. |
| Cloudflare Worker and D1 | Deploy the private Worker with its D1 binding and secret bindings. Rehearse migrations locally, review compatibility with the prior Worker, and verify backup or recovery before applying production changes. |

Use a public GitHub repository for Pages on GitHub Free. Set minimal job
permissions and give the deployment job only the permissions needed to promote
its artifact. Keep a single production deploy running at a time, verify the
candidate is current, and promote only successful artifacts. Preserve the
previous artifact on failure and record the commit, run, and deployment IDs.
Verify that a GitHub App-authored push triggers the release workflow.
[Triggering GitHub Actions workflows](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)

Before provisioning, check current plan allowances and alert thresholds for
Pages build minutes or counts, static artifact size and bandwidth, Actions
usage, Worker requests and CPU, and D1 operations and storage. Use free
provider hostnames, build filters, indexed D1 lookups, and bounded retries.
Pause nonessential builds or publication near capacity and keep the public
artifact available. Require approval before production setup and stay on
free plans. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
· [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
· [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
· [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/)

Use the reviewed rollback process in [architecture](ARCHITECTURE.md).
After the public URL and sitemap are verified, submit the sitemap in Google
Search Console using an appropriate verification method.

## Admin build and SPA routing

Build from the repository root with `npm run build:admin`. The output is
`apps/admin/dist/`. When deployment is approved, use Cloudflare Pages' SPA
fallback to serve `index.html` for direct requests such as `/problems/new`.
Keep the output free of a top-level `404.html` and let React Router render
the client-side not-found route. Reserve `/api/*` for the future same-origin
Worker proxy and keep API requests out of the SPA fallback.
[Cloudflare Pages SPA routing](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

Use `apps/admin/.env.example` to set up an ignored local Vite environment file
inside the workspace if needed. `VITE_ADMIN_API_BASE_URL` defaults to `/api`
and accepts an HTTPS URL or loopback HTTP for local development. Every
`VITE_*` value is public. Store future OAuth and publishing secrets only on
the server. The current shell validates the setting and makes no API requests.
Keep it local until the authentication and authorization boundary is ready.
