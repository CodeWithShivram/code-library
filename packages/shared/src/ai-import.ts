import * as z from 'zod';
import { LANGUAGE_LABELS } from './constants.ts';
import type { PublishedProblem, Subtopic, Topic } from './content.ts';
import { programmingLanguageSchema } from './primitives.ts';

export const DEFAULT_AI_MODEL = 'gemini-3.5-flash-lite';
export const MAX_AI_FILE_BYTES = 1024 * 1024;
export const MAX_AI_TEXT_BYTES = 64 * 1024;
export const MAX_AI_PROBLEMS = 5;
export const DEFAULT_AI_LANGUAGES = ['javascript', 'python', 'java'] as const;
export const AI_IMPORT_MODES = {
  statement: 'Problem statement only',
  solution: 'Solution code only',
  both: 'Problem statement and solution code',
} as const;

export const aiImportRequestSchema = z.strictObject({
  mode: z.enum(['statement', 'solution', 'both']),
  languages: z
    .array(programmingLanguageSchema)
    .min(1)
    .max(Object.keys(LANGUAGE_LABELS).length)
    .refine((languages) => new Set(languages).size === languages.length),
  input: z.discriminatedUnion('kind', [
    z.strictObject({ kind: z.literal('text'), text: z.string().min(1).max(MAX_AI_TEXT_BYTES) }),
    z.strictObject({
      kind: z.literal('pdf'),
      data: z.base64().max(Math.ceil(MAX_AI_FILE_BYTES / 3) * 4),
    }),
  ]),
});

export type AiImportRequest = z.infer<typeof aiImportRequestSchema>;
export type AiImportResult = {
  topics: Topic[];
  subtopics: Subtopic[];
  problems: {
    problem: PublishedProblem;
    sourceFields: string[];
    sourceLanguages: PublishedProblem['solutions'][number]['language'][];
  }[];
};
