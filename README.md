# CodeLibrary

CodeLibrary is a public coding problem and solution library. The target is
free access for visitors and a single authorized publisher, using free-tier
infrastructure, with no ads or subscriptions.

## Project structure

The Astro workspace lives in `apps/web/` and has the following structure:

```text
/
├── public/
│   └── favicon.svg
├── src
│   ├── assets
│   │   └── astro.svg
│   ├── components
│   │   └── Welcome.astro
│   ├── layouts
│   │   └── Layout.astro
│   ├── pages
│   │   └── index.astro
│   └── styles
│       └── global.css
└── package.json
```

The public site, React admin shell, and local Worker API are npm workspaces.
The admin shell is for local development. Keep it off production until server-side
authentication and authorization are in place. `apps/api/` contains the Hono
health and version endpoints. `packages/shared/`, `packages/config/`, and
`content/` reserve locations for shared packages and published Markdown.

Phase 1 remains open. The release baseline still requires Step 1.8 shared
contracts, repository-wide checks, and the final audit.
See the [audit status](docs/IMPLEMENTATION_PLAN.md#phase-1-release-audit).

## Local development

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm ci` | Installs the versions in the root lockfile |
| `npm run dev -- --background` | Starts the web dev server in background mode |
| `npm run dev:admin` | Runs the admin shell at `http://127.0.0.1:5173` |
| `npm run build` | Builds the web and admin sites and bundles the Worker with Wrangler dry-run |
| `npm run dev:api` | Starts the Worker locally at `http://127.0.0.1:8787` |
| `npm run check:api` | Generates local Worker types and runs strict TypeScript |
| `npm run test:api` | Runs the API tests using the local Workers runtime |
| `npm run build:api` | Bundles the API without deploying it |
| `npm run build:admin` | Builds the admin shell for production-mode verification |
| `npm run preview:web` | Previews the production web build locally |
| `npm run preview:admin` | Previews the admin build at `http://127.0.0.1:4173` |
| `npm run check --workspace=@code-library/admin` | Type-checks the admin workspace |
| `npm run test --workspace=@code-library/admin` | Runs the admin foundation tests |
| `npm run astro -w @code-library/web -- --help` | Shows Astro CLI help for the web workspace |

The verified baseline is Node.js 26.13.1, npm 11.20.0, and Astro 7.4.14.
See [AGENTS.md](AGENTS.md) for dev server management and contribution rules.

The admin workspace uses the system light or dark theme. Its sign-in route,
dashboard metrics, and management routes are placeholders. The optional
`VITE_ADMIN_API_BASE_URL` is public browser configuration. See the
[admin deployment notes](docs/DEPLOYMENT.md#admin-build-and-spa-routing).

See [API](docs/API.md) for endpoints and local configuration.

## Documentation

- [Requirements](docs/REQUIREMENTS.md) and [architecture](docs/ARCHITECTURE.md)
- [Content schema](docs/CONTENT_SCHEMA.md) and [security](docs/SECURITY.md)
- [Testing](docs/TESTING.md) and [deployment](docs/DEPLOYMENT.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md), [decisions](docs/DECISIONS.md), and [handoff](docs/HANDOFF.md)
