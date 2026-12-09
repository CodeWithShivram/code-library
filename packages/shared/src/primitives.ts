import * as z from 'zod';
import { CONTENT_LIMITS, DIFFICULTIES, LANGUAGE_LABELS, PUBLICATION_STATES } from './constants.ts';

const kebabCase = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const reservedWindowsName = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/;
const limits = CONTENT_LIMITS;

export const entityIdSchema = z.uuid();
export const requestIdSchema = z.uuidv4();
export const slugSchema = z
  .string()
  .max(limits.slug)
  .regex(kebabCase)
  .refine((slug) => !reservedWindowsName.test(slug), 'Reserved file name');
export const titleSchema = z.string().trim().min(1).max(limits.title);
export const shortDescriptionSchema = z.string().trim().min(1).max(limits.description);
export const markdownSchema = z
  .string()
  .max(limits.markdown)
  .regex(/\S/, 'Markdown cannot be blank');
export const tagSchema = z.string().trim().toLowerCase().max(limits.tag).regex(kebabCase);
export const timestampSchema = z.iso.datetime();
export const difficultySchema = z.enum(DIFFICULTIES);
export const programmingLanguageSchema = z.enum(
  Object.keys(LANGUAGE_LABELS) as (keyof typeof LANGUAGE_LABELS)[],
);
export const publicationStateSchema = z.enum(PUBLICATION_STATES);
export const revisionSchema = z.int().min(1);
export const sourceCodeSchema = z
  .string()
  .max(limits.sourceCode)
  .regex(/\S/, 'Source code cannot be blank');
export const timeComplexitySchema = z.string().trim().min(1).max(limits.complexity);
export const spaceComplexitySchema = z.string().trim().min(1).max(limits.complexity);
