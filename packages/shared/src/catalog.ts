import { parseDocument, stringify } from 'yaml';
import * as z from 'zod';
import { publishedProblemSchema, subtopicSchema, topicSchema } from './content.ts';
import { slugSchema } from './primitives.ts';

export const catalogEntrySchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('topic'), data: topicSchema }),
  z.strictObject({ kind: z.literal('subtopic'), data: subtopicSchema }),
  z.strictObject({ kind: z.literal('problem'), data: publishedProblemSchema }),
]);
export type CatalogEntry = z.infer<typeof catalogEntrySchema>;
export type CatalogFile = { path: string; text: string };
export type CatalogRecord = CatalogEntry & { path: string };
export const MAX_UPLOAD_FILES = 20;
export const MAX_FILE_BYTES = 256 * 1024;
export const MAX_REQUEST_BYTES = 2 * 1024 * 1024;

export function utf8Size(text: string) {
  let size = 0;
  for (const character of text) {
    const point = character.codePointAt(0)!;
    size += point < 0x80 ? 1 : point < 0x800 ? 2 : point < 0x10000 ? 3 : 4;
  }
  return size;
}

export function isCatalogPath(path: string) {
  const parts = path.split('/');
  if (parts[0] !== 'content' || !parts.at(-1)?.endsWith('.md')) return false;
  const slug = parts.at(-1)?.slice(0, -3);
  if (!slugSchema.safeParse(slug).success) return false;
  if (parts[1] === 'subtopics') return parts.length === 4 && slugSchema.safeParse(parts[2]).success;
  return parts.length === 3 && (parts[1] === 'topics' || parts[1] === 'problems');
}

export function parseCatalogMarkdown(text: string, kind?: CatalogEntry['kind']): CatalogEntry {
  if (utf8Size(text) > MAX_FILE_BYTES) throw new Error('Markdown file exceeds 256 KiB.');
  const match = /^---[ \t]*\r?\n([\s\S]*?)^---[ \t]*(?:\r?\n|$)([\s\S]*)/m.exec(
    text.replace(/^\uFEFF/, ''),
  );
  if (!match || match.index !== 0) throw new Error('Expected YAML frontmatter.');
  const doc = parseDocument(match[1], { schema: 'core', uniqueKeys: true });
  if (doc.errors.length || doc.warnings.length)
    throw new Error('Invalid YAML frontmatter. Check syntax and unique keys.');
  let metadata: unknown;
  try {
    metadata = doc.toJS({ maxAliasCount: 0 });
  } catch {
    throw new Error('YAML aliases are not supported.');
  }
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata))
    throw new Error('Frontmatter must be a YAML mapping.');
  const inferred =
    kind ?? ('subtopicId' in metadata ? 'problem' : 'topicId' in metadata ? 'subtopic' : 'topic');
  if (inferred === 'problem' && 'statement' in metadata)
    throw new Error('Put the statement in the Markdown body.');
  const result = catalogEntrySchema.safeParse({
    kind: inferred,
    data: inferred === 'problem' ? { ...metadata, statement: match[2] } : metadata,
  });
  if (!result.success) {
    const issue = result.error.issues[0];
    const keys = issue.code === 'unrecognized_keys' ? ` (${issue.keys.join(', ')})` : '';
    throw new Error(`${issue.path.join('.') || 'frontmatter'}: ${issue.message}${keys}`);
  }
  return result.data;
}

export function writeCatalogMarkdown(entry: CatalogEntry) {
  const { statement, ...metadata } =
    entry.kind === 'problem' ? entry.data : { ...entry.data, statement: '' };
  const yaml = stringify(metadata, { lineWidth: 0 });
  const keepWithSeparator = yaml.endsWith('\n\n') ? '...' + '\n' : '';
  return `---\n${yaml}${keepWithSeparator}---\n${statement}`;
}

export function catalogPath(entry: CatalogEntry, entries: readonly CatalogEntry[]) {
  if (entry.kind === 'topic') return `content/topics/${entry.data.slug}.md`;
  if (entry.kind === 'problem') return `content/problems/${entry.data.slug}.md`;
  const topicId = entry.data.topicId.toLowerCase();
  const parent = entries.find(
    (item) => item.kind === 'topic' && item.data.id.toLowerCase() === topicId,
  );
  if (!parent) throw new Error('The subtopic references an unknown topic.');
  return `content/subtopics/${parent.data.slug}/${entry.data.slug}.md`;
}

export function readCatalog(files: readonly CatalogFile[]): CatalogRecord[] {
  const records = files.map(({ path, text }): CatalogRecord => {
    if (!isCatalogPath(path)) throw new Error(`Invalid catalog path: ${path}`);
    const kind = path.startsWith('content/topics/')
      ? 'topic'
      : path.startsWith('content/subtopics/')
        ? 'subtopic'
        : 'problem';
    try {
      return { ...parseCatalogMarkdown(text, kind), path };
    } catch (error) {
      throw new Error(`${path}: ${error instanceof Error ? error.message : 'Invalid content'}`, {
        cause: error,
      });
    }
  });
  const ids = new Set<string>();
  const solutionIds = new Set<string>();
  const paths = new Set<string>();
  const topics = new Set(
    records.filter((item) => item.kind === 'topic').map(({ data }) => data.id.toLowerCase()),
  );
  const subtopics = new Map(
    records.flatMap((item) =>
      item.kind === 'subtopic'
        ? [[item.data.id.toLowerCase(), item.data.topicId.toLowerCase()] as const]
        : [],
    ),
  );
  for (const record of records) {
    const id = `${record.kind}:${record.data.id.toLowerCase()}`;
    if (ids.has(id)) throw new Error(`${record.path}: duplicate ${record.kind} ID.`);
    ids.add(id);
    const expected = catalogPath(record, records);
    if (paths.has(expected)) throw new Error(`${record.path}: duplicate catalog slug.`);
    paths.add(expected);
    if (record.path !== expected) throw new Error(`${record.path}: expected path ${expected}.`);
    if (record.kind !== 'problem') continue;
    const { topicId, subtopicId, solutions } = record.data;
    if (
      !topics.has(topicId.toLowerCase()) ||
      subtopics.get(subtopicId.toLowerCase()) !== topicId.toLowerCase()
    ) {
      throw new Error(`${record.path}: select a subtopic that belongs to the problem's topic.`);
    }
    for (const solution of solutions) {
      const key = solution.id.toLowerCase();
      if (solutionIds.has(key)) throw new Error(`${record.path}: duplicate solution ID.`);
      solutionIds.add(key);
    }
  }
  return records;
}

export const catalogChangesSchema = z.strictObject({
  revision: z.string().regex(/^[a-f0-9]{40,64}$/),
  confirmed: z.literal(true),
  changes: z
    .array(
      z.discriminatedUnion('action', [
        z.strictObject({
          action: z.literal('save'),
          currentPath: z.string().refine(isCatalogPath).optional(),
          entry: catalogEntrySchema,
        }),
        z.strictObject({
          action: z.literal('delete'),
          currentPath: z.string().refine(isCatalogPath),
        }),
      ]),
    )
    .min(1)
    .max(MAX_UPLOAD_FILES),
});
export type CatalogChanges = z.infer<typeof catalogChangesSchema>;
