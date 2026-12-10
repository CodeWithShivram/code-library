# Content schema

Each file starts with a YAML mapping between `---` lines. Use UTF-8,
stable UUIDs, UTC ISO 8601 timestamps, and lowercase kebab-case slugs.
The loader validates files with the shared Zod schemas.

| File | Frontmatter and body |
| --- | --- |
| `content/topics/<slug>.md` | `id`, `slug`, `name`, `description`, `displayOrder`, `createdAt`, `updatedAt`. |
| `content/subtopics/<topic-slug>/<slug>.md` | Topic fields plus `topicId`. The folder matches the parent topic's slug. |
| `content/problems/<slug>.md` | `id`, `slug`, `title`, `topicId`, `subtopicId`, `difficulty`, `tags`, `examples`, `constraints`, `solutions`, `createdAt`, `updatedAt`. Optional `importedAt` records when the admin prepared the upload preview. The Markdown body is the problem statement. |

Examples have string `input` and `output` fields and an optional Markdown
`explanation`. Quote inputs or outputs that YAML could read as numbers,
booleans, arrays, or null. Constraints are strings. Each solution has an
`id`, canonical `language`, `sourceCode`, optional Markdown `explanation`,
`timeComplexity`, and `spaceComplexity`. Use a YAML literal block (`|`) for
source code to preserve indentation, blank lines, and Unicode. YAML
normalizes line endings to LF and the block marker controls the final newline.

Topic and problem slugs are globally unique within each type. Subtopic slugs
are unique per topic. IDs are unique within each entity type. A problem
must reference an existing topic and one of that topic's subtopics.
The loader rejects duplicate YAML keys, YAML aliases, and path mismatches.
Unknown fields, duplicate languages, and private fields such as `revision`
and `status` are rejected by the shared public schemas.

Run `npm run content:validate` before committing edits and
`npm run content:stats` for catalog totals.
