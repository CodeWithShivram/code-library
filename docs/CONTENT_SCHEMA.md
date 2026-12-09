# Content schema

The shared package defines strict Zod schemas for private drafts and public
content values. These objects reject unknown fields. Use stable
UUIDs, UTC ISO 8601 timestamps, and normalized lowercase kebab-case slugs.
Preserve IDs and creation timestamps across edits and rollbacks.

| Entity | Fields |
| --- | --- |
| Topic | `id`, `name`, `slug`, `description`, nonnegative integer `displayOrder`, `createdAt`, `updatedAt`. |
| Subtopic | Topic fields plus required `topicId`. |
| Problem | `id`, `topicId`, `subtopicId`, `title`, `slug`, Markdown `statement`, `difficulty` (`easy`, `medium`, `hard`), normalized `tags`, ordered `examples`, `constraints`, `solutions`, `createdAt`, and `updatedAt`. Private models also carry `revision` and `status`. |
| Example | Text `input` and `output`, with optional Markdown `explanation`. |
| Solution | `id`, canonical `language`, `sourceCode`, optional Markdown `explanation`, and required text `timeComplexity` and `spaceComplexity`. |

## Validation boundaries

- `problemDraftSchema` accepts incomplete drafts with an ID, timestamps, and a
  positive integer revision. Status defaults to `draft`. Partial solutions
  still require IDs. `draftUpdateSchema` takes an expected revision and at
  least one editable field.
- `publicationReadyProblemSchema` requires a complete record with at least one
  example, constraint, and solution. It rejects duplicate solution IDs and
  languages. Examples are ordered values without IDs. Tags are trimmed,
  lowercased, and validated as kebab-case. Duplicate normalized tags are
  rejected. Limits and supported languages live in `@code-library/shared/constants`.
- `toPublishedProblem` validates a complete private record, removes its
  revision and status, and validates the result with `publishedProblemSchema`.
  The public schema rejects private fields. Source code keeps its exact
  whitespace, line endings, and Unicode.
- Cross-record uniqueness, parent existence, Markdown parsing and sanitization,
  and storage enforcement remain later work.

## Planned Git representation and URLs

Use `content/topics/<slug>.md`,
`content/subtopics/<topic-slug>/<slug>.md`, and
`content/problems/<problem-slug>.md`. Use validated YAML frontmatter for IDs,
metadata, references, examples, and constraints. Store the problem statement
and solution sections in the Markdown body. Each solution section has a stable
ID and structured language and complexity metadata, with source in a fenced
code block. Define an unambiguous, round-trip tested section grammar before
accepting imports. Workflow status, draft metadata, and internal audit data
stay in D1. The Git file's existence means release approval, while deployment
success determines live visibility.

## Integrity and deletion

- IDs are unique per entity type. Topic and problem slugs are globally unique
  within their entity type. Subtopic slugs are unique per topic. The public
  problem route is `/problems/<problem-slug>/` beneath the site base.
- A problem references existing parents, and its subtopic must belong to its
  topic. Enforce the same rules in D1, publish validation, and CI.
- Warn on normalized title or statement matches, reject identity and slug collisions, and show the
  source of any conflict during import.
- Freeze slugs after first publication. A future explicit rename requires a
  migration and redirects. Reserve retired published slugs from reuse.
- Restrict deletion of a topic or subtopic with dependents. Require explicit
  reparenting or deletion of dependents first. Confirm deletion, retain
  revisions for recovery, and publish removals as ordinary reviewed commits.
  The next successful artifact removes the page and its search entry. Git
  history retains previously public material.
