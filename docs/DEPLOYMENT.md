# Deployment

## GitHub Pages

The [public site workflow](../.github/workflows/pages.yml) builds from the
root lockfile and deploys `apps/web/dist/` to GitHub Pages. It runs on
`main` pushes that change the website, the Markdown catalog, or shared build
inputs. The Astro base is `/code-library/` and the expected public URL is
`https://codewithshivram.github.io/code-library/`.

In the public GitHub repository, open **Settings → Pages** and set **Build and
deployment → Source** to **GitHub Actions**. The workflow uses its built-in
GitHub token and OIDC permissions. Admin hosting and the Worker remain
separate deployment steps.

Set these process environment variables before building the public site.
The root `.env.example` lists placeholders.

| Variable | Value |
| --- | --- |
| `CODELIBRARY_SITE_URL` | Absolute HTTP(S) origin, with no path or credentials. When unset, Astro omits the sitemap and canonical links. |
| `CODELIBRARY_BASE_PATH` | `/` for an origin-root deploy, or a path such as `/repository/` for GitHub Pages project hosting. Defaults to `/`. |

For a local Pages build, use `$env:CODELIBRARY_SITE_URL = 'https://codewithshivram.github.io'`
and `$env:CODELIBRARY_BASE_PATH = '/code-library/'` in a test PowerShell session,
then run `npm run build:web`. For development without production settings,
use `npm run dev -- --background` from a session with both variables unset.
Deploy the entire `apps/web/dist/` directory at the configured base. Load the
future search client from `BASE_URL` plus `pagefind/pagefind.js` with a single
slash at the boundary. Pagefind infers the result prefix from that bundle URL.
[Pagefind search configuration](https://pagefind.app/docs/search-config/)

| Target                   | Planned release                                                                                                                               |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| GitHub Pages             | The public Astro website is live through GitHub Actions.                                                                                      |
| Cloudflare Pages         | Admin deployed by direct upload. The production service binding serves the same-origin API. |
| Cloudflare Worker and D1 | Private Worker deployed with the production D1 binding and session migration applied. |

Use a public GitHub repository for Pages on GitHub Free. Set minimal job
permissions and give the deployment job only the permissions needed to promote
its artifact. Keep a single production deploy running at a time, verify the
candidate is current, and promote only successful artifacts. Preserve the
previous artifact on failure.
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

After the public URL and sitemap are verified, submit the sitemap in Google
Search Console using an appropriate verification method.

## Admin build and SPA routing

Build from the repository root with `npm run build:admin`. The output is
`apps/admin/dist/`. When deployment is approved, use Cloudflare Pages' SPA
fallback to serve `index.html` for direct requests such as `/problems/new`.
Keep the output free of a top-level `404.html` and let React Router render
the client-side not-found route. The Pages Function forwards `/api/*` through a
production service binding and requires the canonical admin origin.
[Cloudflare Pages SPA routing](https://developers.cloudflare.com/pages/configuration/serving-pages/#single-page-application-spa-rendering)

The admin login URL is `https://code-library-admin.pages.dev/login`.
The GitHub OAuth callback URL is
`https://code-library-admin.pages.dev/api/auth/github/callback`.
Set `GITHUB_OAUTH_CLIENT_ID`, `GITHUB_OAUTH_CLIENT_SECRET`, and
`GITHUB_APP_PRIVATE_KEY` as Worker secrets. The production Worker uses
`CONTENT_SOURCE=github` and `GITHUB_PUBLISH_ENABLED=true`. Publishing requires
the authorized administrator's confirmation and a matching GitHub branch head.

AI import uses `GEMINI_API_KEY` as a Worker secret and `GEMINI_MODEL` as a Worker
variable. The production model is `gemini-3.5-flash-lite` on the Gemini free tier.
