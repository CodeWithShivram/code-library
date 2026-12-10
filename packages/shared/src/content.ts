import * as z from 'zod';
import { CONTENT_LIMITS as limits } from './constants.ts';
import {
  difficultySchema,
  entityIdSchema,
  markdownSchema,
  programmingLanguageSchema,
  publicationStateSchema,
  revisionSchema,
  shortDescriptionSchema,
  slugSchema,
  sourceCodeSchema,
  spaceComplexitySchema,
  tagSchema,
  timeComplexitySchema,
  timestampSchema,
  titleSchema,
} from './primitives.ts';

const timestamps = { createdAt: timestampSchema, updatedAt: timestampSchema };
const topic = {
  id: entityIdSchema,
  slug: slugSchema,
  name: titleSchema,
  description: shortDescriptionSchema,
  displayOrder: z.int().nonnegative(),
  ...timestamps,
};

function checkTimestampOrder(
  record: { createdAt: string; updatedAt: string },
  context: z.RefinementCtx,
) {
  if (Date.parse(record.updatedAt) < Date.parse(record.createdAt)) {
    context.addIssue({ code: 'custom', path: ['updatedAt'], message: 'Cannot precede createdAt' });
  }
}

export const topicSchema = z.strictObject(topic).superRefine(checkTimestampOrder);
export const subtopicSchema = z
  .strictObject({ ...topic, topicId: entityIdSchema })
  .superRefine(checkTimestampOrder);

export const problemExampleSchema = z.strictObject({
  input: z.string().max(limits.exampleText),
  output: z.string().max(limits.exampleText),
  explanation: markdownSchema.optional(),
});

export const problemConstraintSchema = z.string().trim().min(1).max(limits.constraint);

export const solutionSchema = z.strictObject({
  id: entityIdSchema,
  language: programmingLanguageSchema,
  sourceCode: sourceCodeSchema,
  explanation: markdownSchema.optional(),
  timeComplexity: timeComplexitySchema,
  spaceComplexity: spaceComplexitySchema,
});

const editableFields = {
  topicId: entityIdSchema,
  subtopicId: entityIdSchema,
  slug: slugSchema,
  title: titleSchema,
  difficulty: difficultySchema,
  statement: markdownSchema,
  examples: z.array(problemExampleSchema).max(limits.examples),
  constraints: z.array(problemConstraintSchema).max(limits.constraints),
  tags: z.array(tagSchema).max(limits.tags),
  solutions: z.array(solutionSchema).max(limits.solutions),
};

const completeProblem = z.strictObject({
  id: entityIdSchema,
  ...editableFields,
  examples: editableFields.examples.min(1),
  constraints: editableFields.constraints.min(1),
  solutions: editableFields.solutions.min(1),
  importedAt: timestampSchema.optional(),
  ...timestamps,
});

const draftFields = z
  .strictObject({
    ...editableFields,
    solutions: z.array(solutionSchema.partial().required({ id: true })).max(limits.solutions),
  })
  .partial();

function flagDuplicates(
  values: readonly string[],
  path: (index: number) => (string | number)[],
  context: z.RefinementCtx,
  normalize: (value: string) => string = (value) => value,
) {
  const seen = new Set<string>();
  values.forEach((value, index) => {
    const normalized = normalize(value);
    if (seen.has(normalized)) {
      context.addIssue({ code: 'custom', path: path(index), message: 'Duplicate value' });
    }
    seen.add(normalized);
  });
}

function checkDraftCollections(
  record: { tags?: string[]; solutions?: { id: string }[] },
  context: z.RefinementCtx,
) {
  flagDuplicates(record.tags ?? [], (index) => ['tags', index], context);
  flagDuplicates(
    record.solutions?.map(({ id }) => id) ?? [],
    (index) => ['solutions', index, 'id'],
    context,
    (id) => id.toLowerCase(),
  );
}

function checkCompleteProblem(record: z.infer<typeof completeProblem>, context: z.RefinementCtx) {
  checkTimestampOrder(record, context);
  checkDraftCollections(record, context);
  flagDuplicates(
    record.solutions.map(({ language }) => language),
    (index) => ['solutions', index, 'language'],
    context,
  );
}

export const publishedProblemSchema = completeProblem.superRefine(checkCompleteProblem);
export const publicationReadyProblemSchema = completeProblem
  .extend({
    revision: revisionSchema,
    status: publicationStateSchema,
  })
  .superRefine(checkCompleteProblem);

export const problemDraftSchema = draftFields
  .extend({
    id: entityIdSchema,
    ...timestamps,
    revision: revisionSchema,
    status: publicationStateSchema.default('draft'),
  })
  .superRefine((record, context) => {
    checkTimestampOrder(record, context);
    checkDraftCollections(record, context);
  });

export const draftUpdateSchema = z.strictObject({
  expectedRevision: revisionSchema,
  changes: draftFields
    .refine(
      (changes) => Object.values(changes).some((value) => value !== undefined),
      'Provide at least one change',
    )
    .superRefine(checkDraftCollections),
});

export type Topic = z.infer<typeof topicSchema>;
export type Subtopic = z.infer<typeof subtopicSchema>;
export type ProblemExample = z.infer<typeof problemExampleSchema>;
export type ProblemConstraint = z.infer<typeof problemConstraintSchema>;
export type Solution = z.infer<typeof solutionSchema>;
export type ProblemDraft = z.infer<typeof problemDraftSchema>;
export type DraftUpdate = z.infer<typeof draftUpdateSchema>;
export type PublicationReadyProblem = z.infer<typeof publicationReadyProblemSchema>;
export type PublishedProblem = z.infer<typeof publishedProblemSchema>;

export function toPublishedProblem(value: unknown): PublishedProblem {
  const {
    revision: _revision,
    status: _status,
    ...content
  } = publicationReadyProblemSchema.parse(value);
  return publishedProblemSchema.parse(content);
}
