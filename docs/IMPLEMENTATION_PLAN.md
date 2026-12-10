# Implementation plan

Implement one phase at a time. The [requirements](REQUIREMENTS.md) define
the scope and the [handoff](HANDOFF.md) records verification.

| Phase | Deliverable | Status |
| --- | --- | --- |
| 1. Project foundation | npm workspaces, Astro, React admin shell, Worker API, shared types, and local checks | Locally complete. The verified baseline was pushed to GitHub. |
| 2. Content storage and sample problems | Markdown catalog, shared-schema validation, sample problems, and a basic homepage list | Implemented locally with 2 topics, 8 subtopics, 12 problems, and 36 solutions. |
| 3. Public website | Topic and subtopic navigation, problem pages, and readable code examples | Implemented locally |
| 4. Search and filters | Pagefind search and topic, subtopic, difficulty, and tag filters | Planned |
| 5. Admin authentication and content management | GitHub sign-in for one account, server-side sessions, and simple Markdown editing forms | Local admin implemented. GitHub sign-in verified. |
| 6. Bulk upload and publishing | Bounded Markdown uploads, validation with exact conflict checks, and publishing approved content to GitHub | Publisher App Contents read and write access verified. Production publishing enabled with confirmation. First manual publication pending. |
| 7. Testing and free deployment | Cover critical flows and deploy approved apps within free-tier limits | Public website, Cloudflare admin, private Worker, and D1 deployed on free plans. Production sign-in, catalog access, and logout verified by the account holder. |

## Phase 1 release audit

The local audit passed in `a079104` with 66 tests, a clean lockfile install,
and production builds. It was pushed to GitHub `main`. Application hosting
and Linux execution were outside that audit.

## Phase 2 acceptance

The public build loads the same catalog as `npm run content:validate` and
`npm run content:stats`. Validation checks metadata, paths, unique IDs and
slugs, and references. The homepage lists the actual problems and counts.
See the [content schema](CONTENT_SCHEMA.md) for the file layout and editing rules.

## Phase 3 acceptance

The homepage, problem directory, topic index, topic and subtopic pages, and
individual problem pages are generated from the public catalog. Problem pages
show the statement, examples, constraints, highlighted solutions, complexity,
and previous and next links. Theme and language choices persist locally.
Search and filters remain Phase 4.

## AI-assisted import

Import drafts from pasted text or supported files, then use the existing
Markdown preview and confirmation flow. The approved Cloudflare release uses
a Worker Gemini secret. Live Gemini verification passed with two synthetic
problems and JavaScript, Python, and Java solutions.
Upload previews and the admin Problems list display import timestamps.
