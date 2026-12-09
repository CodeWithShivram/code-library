import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  publishedProblemSchema,
  subtopicSchema,
  topicSchema,
  type PublishedProblem,
  type Subtopic,
  type Topic,
} from '@code-library/shared/content';
import { parseDocument } from 'yaml';

type Entry<T> = { file: string; data: T };
type Document = { metadata: Record<string, unknown>; body: string };
type Schema<T> = { parse(value: unknown): T };

async function entriesIn(directory: string) {
  const entries = await readdir(directory, { withFileTypes: true });
  return entries.sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

async function markdownFiles(directory: string, allowDirectories = false) {
  return (await entriesIn(directory))
    .filter((entry) => /\.md$/i.test(entry.name) || (!allowDirectories && entry.isDirectory()))
    .map((entry) => {
      const path = join(directory, entry.name);
      if (!entry.isFile()) throw new Error(`${path}: expected a regular Markdown file`);
      return path;
    });
}

async function readEntry<T>(
  file: string,
  directory: string,
  schema: Schema<T>,
  project: (document: Document) => unknown = ({ metadata }) => metadata,
): Promise<Entry<T>> {
  const name = relative(directory, file);
  try {
    const source = await readFile(file, 'utf8');
    const match = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)^---[ \t]*(?:\r?\n|$)([\s\S]*)/m.exec(source);
    if (!match || match.index !== 0) throw new Error('expected YAML frontmatter');
    const doc = parseDocument(match[1], { schema: 'core', uniqueKeys: true });
    const issue = doc.errors[0] ?? doc.warnings[0];
    if (issue) throw new Error(issue.message);
    const metadata: unknown = doc.toJS({ maxAliasCount: 0 });
    if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
      throw new Error('frontmatter must be a YAML mapping');
    }
    const data = schema.parse(
      project({ metadata: metadata as Document['metadata'], body: match[2] }),
    );
    return { file: name, data };
  } catch (error) {
    throw new Error(`${name}: ${error instanceof Error ? error.message : String(error)}`, {
      cause: error,
    });
  }
}

function indexBy<T>(entries: Entry<T>[], field: string, keyOf: (value: T) => string) {
  const index = new Map<string, Entry<T>>();
  for (const entry of entries) {
    const key = keyOf(entry.data);
    const prior = index.get(key);
    if (prior)
      throw new Error(`${entry.file}: duplicate ${field} "${key}" (also in ${prior.file})`);
    index.set(key, entry);
  }
  return index;
}

function validatePaths<T>(entries: Entry<T>[], pathFor: (entry: Entry<T>) => string) {
  for (const entry of entries) {
    const expected = pathFor(entry);
    if (entry.file !== expected) throw new Error(`${entry.file}: expected path ${expected}`);
  }
}

function compareDisplayOrder(a: Topic, b: Topic) {
  return a.displayOrder - b.displayOrder || a.slug.localeCompare(b.slug, 'en');
}

export async function loadCatalog(root: string | URL) {
  const directory = typeof root === 'string' ? root : fileURLToPath(root);
  const topicFiles = await markdownFiles(join(directory, 'topics'));
  const subtopicDirectory = join(directory, 'subtopics');
  const misplacedSubtopic = (await markdownFiles(subtopicDirectory, true))[0];
  if (misplacedSubtopic) {
    throw new Error(`${relative(directory, misplacedSubtopic)}: expected a parent topic directory`);
  }
  const subtopicFolders = (await entriesIn(subtopicDirectory)).filter((entry) =>
    entry.isDirectory(),
  );
  const subtopicFiles = (
    await Promise.all(
      subtopicFolders.map((folder) => markdownFiles(join(subtopicDirectory, folder.name))),
    )
  ).flat();
  const problemFiles = await markdownFiles(join(directory, 'problems'));

  const topics = await Promise.all(
    topicFiles.map((file) => readEntry(file, directory, topicSchema)),
  );
  const topicsById = indexBy(topics, 'topic ID', ({ id }) => id.toLowerCase());
  indexBy(topics, 'topic slug', ({ slug }) => slug);
  validatePaths(topics, ({ data }) => join('topics', `${data.slug}.md`));

  const subtopics = await Promise.all(
    subtopicFiles.map((file) => readEntry(file, directory, subtopicSchema)),
  );
  const subtopicsById = indexBy(subtopics, 'subtopic ID', ({ id }) => id.toLowerCase());
  indexBy(
    subtopics,
    'subtopic slug within topic',
    ({ topicId, slug }) => `${topicId.toLowerCase()}/${slug}`,
  );
  validatePaths(subtopics, ({ file, data: { topicId, slug } }) => {
    const topic = topicsById.get(topicId.toLowerCase());
    if (!topic) throw new Error(`${file}: unknown topicId "${topicId}"`);
    return join('subtopics', topic.data.slug, `${slug}.md`);
  });

  const problems = await Promise.all(
    problemFiles.map((file) =>
      readEntry(file, directory, publishedProblemSchema, ({ metadata, body }) => {
        if (Object.hasOwn(metadata, 'statement')) {
          throw new Error('put the statement in the Markdown body');
        }
        return { ...metadata, statement: body };
      }),
    ),
  );
  indexBy(problems, 'problem ID', ({ id }) => id.toLowerCase());
  const problemsBySlug = indexBy(problems, 'problem slug', ({ slug }) => slug);
  validatePaths(problems, ({ file, data: { slug, topicId, subtopicId } }) => {
    if (!topicsById.has(topicId.toLowerCase()))
      throw new Error(`${file}: unknown topicId "${topicId}"`);
    const subtopic = subtopicsById.get(subtopicId.toLowerCase());
    if (!subtopic) throw new Error(`${file}: unknown subtopicId "${subtopicId}"`);
    if (subtopic.data.topicId.toLowerCase() !== topicId.toLowerCase()) {
      throw new Error(`${file}: subtopic belongs to a different topic`);
    }
    return join('problems', `${slug}.md`);
  });
  indexBy(
    problems.flatMap(({ file, data }) =>
      data.solutions.map((solution) => ({ file, data: solution })),
    ),
    'solution ID',
    ({ id }) => id.toLowerCase(),
  );

  const orderedTopics = topics.map(({ data }) => data).sort(compareDisplayOrder);
  const orderedSubtopics = subtopics.map(({ data }) => data).sort(compareDisplayOrder);
  const orderedProblems = problems
    .map(({ data }) => data)
    .sort((a, b) => a.title.localeCompare(b.title, 'en'));

  return {
    getTopics: (): readonly Topic[] => orderedTopics,
    getSubtopicsByTopic: (topicId: string): readonly Subtopic[] =>
      orderedSubtopics.filter(
        (subtopic) => subtopic.topicId.toLowerCase() === topicId.toLowerCase(),
      ),
    getProblems: (): readonly PublishedProblem[] => orderedProblems,
    getProblemsByTopic: (topicId: string): readonly PublishedProblem[] =>
      orderedProblems.filter((problem) => problem.topicId.toLowerCase() === topicId.toLowerCase()),
    getProblemsBySubtopic: (subtopicId: string): readonly PublishedProblem[] =>
      orderedProblems.filter(
        (problem) => problem.subtopicId.toLowerCase() === subtopicId.toLowerCase(),
      ),
    getProblemBySlug: (slug: string): PublishedProblem | undefined =>
      problemsBySlug.get(slug)?.data,
  };
}

export function getCatalogStats(catalog: Awaited<ReturnType<typeof loadCatalog>>) {
  const topics = catalog.getTopics();
  const problems = catalog.getProblems();
  return {
    topics: topics.length,
    subtopics: topics.reduce((sum, topic) => sum + catalog.getSubtopicsByTopic(topic.id).length, 0),
    problems: problems.length,
    solutions: problems.reduce((sum, problem) => sum + problem.solutions.length, 0),
  };
}
