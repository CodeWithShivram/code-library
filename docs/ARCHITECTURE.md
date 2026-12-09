# Architecture

CodeLibrary runs as an npm workspaces monorepo with one root lockfile.

| Location | Responsibility |
| --- | --- |
| `apps/web` | Static Astro site with Tailwind CSS, a catalog homepage, a problem directory, topic and subtopic pages, highlighted solutions, and a build-time Pagefind index. |
| `apps/web/src/lib/catalog.server.ts` | Node-only Markdown loader used by Astro, the catalog commands, and tests. Validates file paths, metadata, unique keys, and references. |
| `apps/admin` | React and Vite admin shell. GitHub sign-in and simple editing forms are planned. |
| `apps/api` | Hono Worker with local health and version routes. Protected admin endpoints and draft persistence are planned. |
| `packages/shared` | Browser-compatible Zod contracts, inferred types, and constants shared by the apps. |
| `packages/config` | Shared TypeScript, ESLint, and Prettier configuration. |
| `content/` | Public Markdown topics, subtopics, problems, and their solution text. |

## Content flow

The public build reads Git-tracked Markdown from `content/` and renders static
HTML. The loader uses the shared public contracts and rejects private fields.
Pagefind indexes the generated public HTML. The public website can be built
without the admin app, a Worker connection, or a database.

Problem numbering and neighboring links follow title order. Slugs define the
permanent routes. Shiki renders code at build time. The copy control uses the
catalog source string directly, including its indentation and final newline.
The only persisted browser settings are the public reader's theme and
preferred solution language.

Later phases will keep drafts in private storage, allow the authorized admin
to publish validated Markdown to GitHub, and use free-tier hosting for the
static site and admin services. See the [deployment plan](DEPLOYMENT.md) and
the [security requirements](SECURITY.md).
