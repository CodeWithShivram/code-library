# CodeLibrary agent instructions

Read [requirements](docs/REQUIREMENTS.md), [architecture](docs/ARCHITECTURE.md),
[implementation plan](docs/IMPLEMENTATION_PLAN.md), and [handoff](docs/HANDOFF.md)
before implementation. Consult the relevant schema, security, testing,
deployment, and decision records for the approved step.

- Implement one approved step at a time. Keep one logical Git commit per step
  and honor any pending commit approval. Preserve existing work and staging.
- Use strict TypeScript, avoid unnecessary dependencies, and verify future
  dependencies against the working Node.js and Astro versions before installing.
- Run relevant checks and tests. Update the implementation plan and handoff
  after each step with evidence, assumptions, blockers, and technical decisions.
- Use PowerShell-compatible commands. Never push or perform destructive
  operations without approval.
- Never create paid resources, expose credentials, or execute uploaded code.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.
From the monorepo root, start with `npm run dev -- --background` and run management
commands as `npm run astro -w @code-library/web -- dev status` (or `stop` or `logs`).

Use `npm run dev:api` for the local Worker and `npm run build:api` for a
non-deploying bundle check. Keep credentials out of environment examples.

Use the single root lockfile. Shared contracts must run in browsers and
Workers without provider credentials or Node-specific APIs. Keep the draft
and published models separate.

Run `npm run check`, `npm run test`, `npm run lint`, and
`npm run format:check` before committing. Install Chromium with
`npm exec -- playwright install chromium` before the first
`npm run test:e2e`. See [testing](docs/TESTING.md) for the local servers and
coverage.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
