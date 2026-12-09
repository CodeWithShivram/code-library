# Architecture decisions

These records describe the design proposed for implementation review.

| Decision | Rationale and follow-up |
| --- | --- |
| One npm workspaces repository and lockfile | Keep public, admin, Worker, and shared code independently buildable with a common dependency graph. Preserve the verified toolchain and validate compatibility before adding dependencies. |
| Static site with a build-time Pagefind index | Public browsing stays available without admin or database access. Approved changes require a successful rebuild before they appear. |
| Private drafts and approved Git Markdown | Keep unpublished content private and use Git to store published Markdown. |
| Separate GitHub Apps for OAuth login and publication | Keep repository writes out of the login flow. Validate the account ID and scope publishing to one repository, a configured branch, and content roots. |
| Same-origin Pages API proxy with a Worker binding | Use first-party cookies on the free admin hostname. Verify preview isolation and total request costs before deployment. |
| Stable IDs and scoped slugs | Keep references and public URLs predictable. Validate uniqueness and parent references when reading the catalog. |
| Step 1.5 uses Tailwind 4 through Vite and keeps Astro 7.4.14 | Keep styling in a global CSS entry point with system fonts and theme tokens. Select the Remark processor explicitly, disable raw Markdown HTML, and sanitize output while keeping Shiki's generated colors. |
| Configure the public origin and Pages base separately | Unset settings support a root local build without SEO URLs. Emit the sitemap and canonical links when the origin is configured. Generate Pagefind from the built HTML and scope the index with page-level markers. |
| Keep the admin shell local until the server auth boundary exists | BrowserRouter owns the placeholder routes, including sign-in. TanStack Query is configured for future integration. The dashboard makes no requests, shows unavailable data, and contains no credential form or token storage. |
| Prefer a same-origin admin API base | Default the public Vite setting to `/api`; validate developer overrides. Cloudflare Pages can serve direct SPA routes while a later Worker proxy owns `/api/*`. |
| Test the local API in the Workers runtime | Use Hono and the official Cloudflare Vitest plugin. Generate types with Wrangler and use its dry-run bundle command. The health check reflects API availability because no database is configured. |
| Resolve shared ESM from source in the monorepo | Let the app bundlers and Vitest resolve the same TypeScript exports. Emit JavaScript and declarations for the shared build. Share strict TypeScript and lint and format configuration while retaining Astro's strict preset. |
| Validate drafts and public records separately | Allow partial draft data with revision tracking. Require complete data at the publication boundary and explicitly project public fields while preserving exact solution text. |
| Run local production smoke tests | Use Chromium for the two production previews and Playwright HTTP requests against a separate local Worker. Use dedicated loopback ports and collect screenshots and traces on failure. |
| Load Markdown from the public build | Reuse the same Node-only loader in Astro, the CLI, and tests. Use YAML literal blocks to keep solution formatting. |

Record any accepted changes to these design decisions when the relevant step
is implemented and verified.
