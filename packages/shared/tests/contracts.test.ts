import { describe, expect, it } from 'vitest';
import * as z from 'zod';
import {
  API_VERSION,
  CONTENT_LIMITS,
  LANGUAGE_LABELS,
  PAGINATION,
  apiErrorResponseSchema,
  apiResponseSchema,
  apiSuccessSchema,
  difficultySchema,
  draftUpdateSchema,
  entityIdSchema,
  healthResponseSchema,
  markdownSchema,
  paginatedResponseSchema,
  paginationMetadataSchema,
  paginationRequestSchema,
  problemConstraintSchema,
  problemDraftSchema,
  problemExampleSchema,
  programmingLanguageSchema,
  publicationReadyProblemSchema,
  publishedProblemSchema,
  requestIdSchema,
  revisionSchema,
  shortDescriptionSchema,
  slugSchema,
  solutionSchema,
  sourceCodeSchema,
  subtopicSchema,
  tagSchema,
  timestampSchema,
  titleSchema,
  toPublishedProblem,
  topicSchema,
  versionResponseSchema,
} from '../src/index.ts';

const id = '01000000-0000-4000-8000-000000000001';
const parentId = '02000000-0000-4000-8000-000000000002';
const childId = '03000000-0000-4000-8000-000000000003';
const solutionId = 'a4000000-0000-4000-8000-000000000004';
const alternateSolutionId = '05000000-0000-4000-8000-000000000005';
const createdAt = '2024-02-29T12:30:00Z';
const updatedAt = '2024-03-01T00:00:00Z';
const sourceCode = '  const label = "雪";\r\n\treturn label;\r\n';
const topic = {
  id: parentId,
  name: 'Arrays',
  slug: 'arrays',
  description: 'Indexed lists',
  displayOrder: 0,
  createdAt,
  updatedAt,
};
const subtopic = {
  ...topic,
  id: childId,
  name: 'Prefix sums',
  slug: 'prefix-sums',
  topicId: parentId,
};
const example = { input: '', output: '0', explanation: 'The empty input has sum zero.' };
const solution = {
  id: solutionId,
  language: 'javascript',
  sourceCode,
  timeComplexity: 'O(n)',
  spaceComplexity: 'O(1)',
};
const problem = {
  id,
  topicId: parentId,
  subtopicId: childId,
  slug: 'total-sum',
  title: 'Total sum',
  statement: 'Return the sum of the values.',
  difficulty: 'easy',
  tags: ['  Prefix-Sum  '],
  examples: [example],
  constraints: ['The input may be empty.'],
  solutions: [solution],
  createdAt,
  updatedAt,
};
const success = { success: true, data: { status: 'ok' }, requestId: id };
const failure = {
  success: false,
  error: { code: 'NOT_FOUND', message: 'Resource unavailable.' },
  requestId: id,
};

describe('primitive validation', () => {
  it('accepts a UUID and a safe lowercase slug', () => {
    expect(entityIdSchema.parse(id)).toBe(id);
    expect(requestIdSchema.parse(id)).toBe(id);
    expect(slugSchema.parse('arrays-101')).toBe('arrays-101');
  });

  it('rejects malformed IDs and a non-v4 request ID', () => {
    expect(entityIdSchema.safeParse('some-id').success).toBe(false);
    expect(requestIdSchema.safeParse(id.replace('-4000-', '-7000-')).success).toBe(false);
  });

  it.each(['../private', 'valid/child', 'valid\\child', '%2e%2e', 'A-Title', '-leading', 'con'])(
    'rejects unsafe or noncanonical slugs: %s',
    (slug) => expect(slugSchema.safeParse(slug).success).toBe(false),
  );

  it('checks supported languages and difficulties', () => {
    for (const language of Object.keys(LANGUAGE_LABELS)) {
      expect(programmingLanguageSchema.safeParse(language).success).toBe(true);
    }
    expect(programmingLanguageSchema.safeParse('C++').success).toBe(false);
    expect(programmingLanguageSchema.safeParse('ruby').success).toBe(false);
    expect(difficultySchema.parse('medium')).toBe('medium');
    expect(difficultySchema.safeParse('expert').success).toBe(false);
  });

  it('checks UTC dates and revisions', () => {
    expect(timestampSchema.parse(createdAt)).toBe(createdAt);
    expect(timestampSchema.safeParse('2023-02-29T12:30:00Z').success).toBe(false);
    expect(timestampSchema.safeParse('2024-02-29T12:30:00+01:00').success).toBe(false);
    for (const invalid of [0, -1, 1.5, '2'])
      expect(revisionSchema.safeParse(invalid).success).toBe(false);
    expect(revisionSchema.parse(1)).toBe(1);
  });

  it('enforces required text and exact length boundaries', () => {
    expect(titleSchema.safeParse(' \t ').success).toBe(false);
    expect(shortDescriptionSchema.safeParse('').success).toBe(false);
    expect(markdownSchema.safeParse('\n\t').success).toBe(false);
    for (const [schema, limit] of [
      [titleSchema, CONTENT_LIMITS.title],
      [markdownSchema, CONTENT_LIMITS.markdown],
      [sourceCodeSchema, CONTENT_LIMITS.sourceCode],
    ] as const) {
      expect(schema.safeParse('x'.repeat(limit)).success).toBe(true);
      expect(schema.safeParse('x'.repeat(limit + 1)).success).toBe(false);
    }
  });

  it('normalizes tags while preserving source code', () => {
    expect(tagSchema.parse('  PREFIX-SUM  ')).toBe('prefix-sum');
    expect(sourceCodeSchema.parse(sourceCode)).toBe(sourceCode);
  });
});

describe('content and publication validation', () => {
  it('validates topics, subtopics, and timestamps', () => {
    expect(topicSchema.parse(topic)).toEqual(topic);
    expect(subtopicSchema.parse(subtopic)).toEqual(subtopic);
    expect(topicSchema.safeParse({ ...topic, displayOrder: -1 }).success).toBe(false);
    expect(topicSchema.safeParse({ ...topic, updatedAt: '2020-01-01T00:00:00Z' }).success).toBe(
      false,
    );
    expect(subtopicSchema.safeParse({ ...subtopic, topicId: undefined }).success).toBe(false);
  });

  it('validates examples, constraints, and exact multiline Unicode solutions', () => {
    expect(problemExampleSchema.parse(example)).toEqual(example);
    expect(problemExampleSchema.safeParse({ input: '1' }).success).toBe(false);
    expect(problemConstraintSchema.parse('  At least one value.  ')).toBe('At least one value.');
    expect(problemConstraintSchema.safeParse(' ').success).toBe(false);
    expect(solutionSchema.parse(solution).sourceCode).toBe(sourceCode);
    expect(solutionSchema.safeParse({ ...solution, spaceComplexity: undefined }).success).toBe(
      false,
    );
  });

  it('validates a complete problem and rejects missing or empty requirements', () => {
    expect(publishedProblemSchema.parse(problem).tags).toEqual(['prefix-sum']);
    for (const patch of [
      { topicId: undefined },
      { statement: '' },
      { examples: [] },
      { constraints: [] },
      { solutions: [] },
    ]) {
      expect(publishedProblemSchema.safeParse({ ...problem, ...patch }).success).toBe(false);
    }
  });

  it('allows incomplete drafts without allowing them to be published', () => {
    const draft = { id, revision: 1, createdAt, updatedAt, solutions: [{ id: solutionId }] };
    expect(problemDraftSchema.parse(draft).status).toBe('draft');
    expect(publicationReadyProblemSchema.safeParse(draft).success).toBe(false);
  });

  it('validates draft changes and requires an expected revision', () => {
    expect(
      draftUpdateSchema.parse({
        expectedRevision: 1,
        changes: { title: 'New title', solutions: [] },
      }).changes.title,
    ).toBe('New title');
    for (const change of [
      { changes: {} },
      { expectedRevision: 1, changes: {} },
      { expectedRevision: 1, changes: { revision: 2 } },
    ]) {
      expect(draftUpdateSchema.safeParse(change).success).toBe(false);
    }
  });

  it('rejects duplicates after case and tag normalization', () => {
    const duplicate = { ...solution, id: solutionId.toUpperCase(), language: 'python' };
    expect(
      problemDraftSchema.safeParse({ ...problem, revision: 1, solutions: [solution, duplicate] })
        .success,
    ).toBe(false);
    expect(
      publishedProblemSchema.safeParse({ ...problem, tags: ['Prefix-Sum', ' prefix-sum '] })
        .success,
    ).toBe(false);
    expect(
      publishedProblemSchema.safeParse({
        ...problem,
        solutions: [solution, { ...solution, id: alternateSolutionId }],
      }).success,
    ).toBe(false);
  });

  it('converts publication-ready content and rejects private or unknown public fields', () => {
    const ready = { ...problem, revision: 1, status: 'draft' };
    expect(publicationReadyProblemSchema.safeParse(ready).success).toBe(true);
    expect(toPublishedProblem(ready)).toEqual({ ...problem, tags: ['prefix-sum'] });
    for (const extra of [{ status: 'published' }, { revision: 1 }, { internalNote: 'fixture' }]) {
      expect(publishedProblemSchema.safeParse({ ...problem, ...extra }).success).toBe(false);
    }
    expect(problemExampleSchema.safeParse({ ...example, id }).success).toBe(false);
  });
});

describe('API contracts', () => {
  it('validates health and typed success responses', () => {
    expect(healthResponseSchema.parse(success)).toEqual(success);
    expect(apiSuccessSchema(z.string()).parse({ ...success, data: 'hello' }).data).toBe('hello');
  });

  it('validates errors and rejects malformed envelopes', () => {
    const schema = apiResponseSchema(z.string());
    expect(apiErrorResponseSchema.parse(failure)).toEqual(failure);
    expect(schema.parse(failure)).toEqual(failure);
    expect(schema.safeParse({ ...failure, data: 'unexpected' }).success).toBe(false);
    expect(schema.safeParse({ ...success, requestId: 'bad-id' }).success).toBe(false);
    expect(
      schema.safeParse({ ...failure, error: { ...failure.error, code: 'UNKNOWN' } }).success,
    ).toBe(false);
  });

  it('validates version payloads and rejects an unsupported API version', () => {
    const response = {
      ...success,
      data: { name: 'CodeLibrary API', version: '0.0.1', apiVersion: API_VERSION },
    };
    expect(versionResponseSchema.parse(response)).toEqual(response);
    expect(
      versionResponseSchema.safeParse({ ...response, data: { ...response.data, apiVersion: 'v2' } })
        .success,
    ).toBe(false);
  });

  it('uses bounded pagination defaults and parses decimal query input', () => {
    expect(paginationRequestSchema.parse({})).toEqual({
      page: PAGINATION.defaultPage,
      limit: PAGINATION.defaultLimit,
    });
    expect(
      paginationRequestSchema.parse({ page: '2', limit: String(PAGINATION.maxLimit) }),
    ).toEqual({ page: 2, limit: PAGINATION.maxLimit });
    for (const value of [0, '1e2', true, '', PAGINATION.maxLimit + 1]) {
      expect(paginationRequestSchema.safeParse({ limit: value }).success).toBe(false);
    }
  });

  it('validates paginated envelopes and checks metadata consistency', () => {
    const pagination = { page: 1, limit: 1, total: 2, totalPages: 2 };
    const schema = paginatedResponseSchema(z.string());
    expect(schema.safeParse({ ...success, data: { items: ['one'], pagination } }).success).toBe(
      true,
    );
    expect(
      schema.safeParse({ ...success, data: { items: ['one', 'two'], pagination } }).success,
    ).toBe(false);
    expect(paginationMetadataSchema.safeParse({ ...pagination, totalPages: 1 }).success).toBe(
      false,
    );
  });
});
