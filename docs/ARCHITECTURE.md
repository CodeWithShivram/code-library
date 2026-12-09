# Architecture

CodeLibrary runs as an npm workspaces monorepo with one root lockfile.

| Location | Responsibility |
| --- | --- |
| `apps/web` | Static Astro site with Tailwind CSS, a catalog homepage, a problem directory, topic and subtopic pages, highlighted solutions, and a build-time Pagefind index. |
| `apps/web/src/lib/catalog.server.ts` | Node-only Markdown loader used by Astro, the catalog commands, and tests. Validates file paths, metadata, unique keys, and references. |
| `apps/admin` | React and Vite admin with a GitHub sign-in, simple edit forms, and Markdown upload preview. |
| `apps/api` | Hono Worker with public health routes, private catalog routes, and D1-backed OAuth state and sessions. |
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

The admin saves Markdown to an isolated local catalog during development.
GitHub mode uses the dedicated Publisher App and a matching branch head
for confirmed writes. The public site and admin services are planned for
free-tier hosting. See the [deployment plan](DEPLOYMENT.md) and the
[security requirements](SECURITY.md).
