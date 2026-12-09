import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { stringify } from 'yaml';
import { getCatalogStats, loadCatalog } from '../src/lib/catalog.server.ts';

const topicId = 'a0000000-0000-4000-8000-000000000001';
const secondTopicId = 'a0000000-0000-4000-8000-000000000002';
const subtopicId = 'b0000000-0000-4000-8000-000000000001';
const secondSubtopicId = 'b0000000-0000-4000-8000-000000000002';
const timestamp = '2026-12-09T00:00:00Z';
const timestamps = { createdAt: timestamp, updatedAt: timestamp };
const topic = {
  id: topicId,
  name: 'Sequences',
  slug: 'sequences',
  description: 'Sequence problems',
  displayOrder: 1,
  ...timestamps,
};
const subtopic = { ...topic, id: subtopicId, name: 'Arrays', slug: 'arrays', topicId };
const solution = {
  id: 'd0000000-0000-4000-8000-000000000001',
  language: 'python',
  sourceCode: 'def pick():\n    # café\n\n    return 1\n',
  timeComplexity: 'O(1)',
  spaceComplexity: 'O(1)',
};
const problem = {
  id: 'c0000000-0000-4000-8000-000000000001',
  title: 'Pick a value',
  slug: 'pick-a-value',
  topicId,
  subtopicId,
  difficulty: 'easy',
  tags: ['arrays'],
  examples: [{ input: '[]', output: '1' }],
  constraints: ['The list is empty.'],
  solutions: [solution],
  ...timestamps,
};

describe('loadCatalog', () => {
  let directory: string;

  async function writeDocument(file: string, raw: string) {
    const path = join(directory, file);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, raw, 'utf8');
  }

  async function write(file: string, metadata: object, body = '') {
    await writeDocument(file, `---\n${stringify(metadata)}---\n${body}`);
  }

  async function addSecondTopic() {
    await write('topics/collections.md', {
      ...topic,
      id: secondTopicId,
      slug: 'collections',
      displayOrder: 0,
    });
    await write('subtopics/collections/arrays.md', {
      ...subtopic,
      id: secondSubtopicId,
      topicId: secondTopicId,
    });
  }

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'code-library-catalog-'));
    await write('topics/sequences.md', topic);
    await write('subtopics/sequences/arrays.md', subtopic);
    await write('problems/pick-a-value.md', problem, 'Pick **one**.\n');
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it('loads all records, supports lookups, and preserves statement and code content', async () => {
    await addSecondTopic();
    const catalog = await loadCatalog(directory);
    expect(catalog.getTopics().map(({ slug }) => slug)).toEqual(['collections', 'sequences']);
    expect(catalog.getSubtopicsByTopic(topicId)).toEqual([subtopic]);
    expect(catalog.getSubtopicsByTopic(secondTopicId)[0]?.slug).toBe('arrays');
    const loaded = catalog.getProblemBySlug(problem.slug);
    expect(loaded?.statement).toBe('Pick **one**.\n');
    expect(loaded?.solutions[0]?.sourceCode).toBe(solution.sourceCode);
    expect(catalog.getProblems()).toEqual([loaded]);
    expect(catalog.getProblemsByTopic(topicId.toUpperCase())).toEqual([loaded]);
    expect(catalog.getProblemsBySubtopic(subtopicId)).toEqual([loaded]);
    expect(catalog.getProblemsByTopic(secondTopicId)).toEqual([]);
    expect(catalog.getProblemBySlug('missing')).toBeUndefined();
    expect(getCatalogStats(catalog)).toEqual({
      topics: 2,
      subtopics: 2,
      problems: 1,
      solutions: 1,
    });
  });

  it.each([
    [
      'topics/second.md',
      { ...topic, id: topicId.toUpperCase(), slug: 'second' },
      /duplicate topic ID/,
    ],
    ['topics/second.md', { ...topic, id: secondTopicId }, /duplicate topic slug/],
    ['subtopics/sequences/second.md', { ...subtopic, slug: 'second' }, /duplicate subtopic ID/],
    [
      'subtopics/sequences/second.md',
      { ...subtopic, id: secondSubtopicId },
      /duplicate subtopic slug/,
    ],
    ['problems/second.md', { ...problem, slug: 'second' }, /duplicate problem ID/],
    [
      'problems/second.md',
      { ...problem, id: 'c0000000-0000-4000-8000-000000000002' },
      /duplicate problem slug/,
    ],
    [
      'problems/second.md',
      { ...problem, id: 'c0000000-0000-4000-8000-000000000002', slug: 'second' },
      /duplicate solution ID/,
    ],
  ] as const)('rejects duplicate IDs and scoped slugs in %s', async (file, metadata, error) => {
    await write(file, metadata, 'Pick another value.');
    await expect(loadCatalog(directory)).rejects.toThrow(error);
  });

  it('rejects unknown parent IDs and a subtopic belonging to another topic', async () => {
    const file = 'problems/pick-a-value.md';
    await write(file, { ...problem, topicId: secondTopicId }, 'Pick one.');
    await expect(loadCatalog(directory)).rejects.toThrow(/unknown topicId/);
    await write(file, { ...problem, subtopicId: secondSubtopicId }, 'Pick one.');
    await expect(loadCatalog(directory)).rejects.toThrow(/unknown subtopicId/);
    await addSecondTopic();
    await expect(loadCatalog(directory)).rejects.toThrow(/subtopic belongs to a different topic/);
  });

  it('rejects a filename that does not match its frontmatter slug', async () => {
    await write('topics/sequences.md', { ...topic, slug: 'different' });
    await expect(loadCatalog(directory)).rejects.toThrow(
      /sequences\.md: expected path .*different\.md/,
    );
  });

  it('rejects invalid schemas and duplicate YAML keys with file context', async () => {
    const file = 'problems/pick-a-value.md';
    await write(file, { ...problem, status: 'draft' }, 'Pick one.');
    await expect(loadCatalog(directory)).rejects.toThrow(/pick-a-value\.md:[\s\S]*status/);
    await writeDocument(file, '---\ntitle: One\ntitle: Two\n---\nStatement');
    await expect(loadCatalog(directory)).rejects.toThrow(
      /pick-a-value\.md:[\s\S]*keys must be unique/i,
    );
  });
});

it('loads the sample catalog with examples, explanations and all three languages per problem', async () => {
  const catalog = await loadCatalog(new URL('../../../content/', import.meta.url));
  expect(getCatalogStats(catalog)).toEqual({
    topics: 2,
    subtopics: 8,
    problems: 12,
    solutions: 36,
  });
  for (const { examples, solutions } of catalog.getProblems()) {
    expect(examples.length).toBeGreaterThanOrEqual(2);
    expect(solutions.map(({ language }) => language)).toEqual(['javascript', 'python', 'java']);
    expect(solutions.every(({ explanation }) => Boolean(explanation))).toBe(true);
  }
});
