# Requirements

CodeLibrary is a free public library of coding problems and solutions.
Visitors can browse without accounts, advertisements, or subscriptions.
Only the authorized GitHub account may manage and publish content.

| Phase | Requirement |
| --- | --- |
| 1. Project foundation | Maintain the npm workspaces, Astro web app, React admin shell, Worker API, shared contracts, and local checks. Locally complete. |
| 2. Content storage and sample problems | Store public topics, subtopics, and problems as Markdown with YAML metadata. Validate the catalog and show real problems and counts on the homepage. |
| 3. Public website | Browse by topic and subtopic. Show individual problems with statements, examples, constraints, highlighted solutions, and per-language complexity. Support keyboard navigation and mobile layouts. |
| 4. Search and filters | Use Pagefind to search public pages and filter by topic, subtopic, difficulty, and tag. |
| 5. Admin authentication and content management | Provide secure sign-in and sign-out for one authorized account. Create, edit, and delete catalog entries with simple Markdown and code fields. Keep drafts private. |
| 6. Bulk upload and publishing | Accept bounded Markdown uploads, report validation and exact ID or slug conflicts, and publish approved content to GitHub. |
| 7. Testing and free deployment | Verify critical public and admin flows, then deploy the approved static site and admin services within free-tier limits. |

See the [implementation plan](IMPLEMENTATION_PLAN.md) for current status and
the [content schema](CONTENT_SCHEMA.md) for the catalog format.
