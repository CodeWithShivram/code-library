export const APPLICATION_NAME = 'CodeLibrary';
export const API_VERSION = 'v1';

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export const PUBLICATION_STATES = [
  'draft',
  'publishing',
  'published',
  'deployment-failed',
] as const;
export const API_ERROR_CODES = [
  'ORIGIN_FORBIDDEN',
  'NOT_FOUND',
  'PAYLOAD_TOO_LARGE',
  'INTERNAL_ERROR',
  'CONFIGURATION_ERROR',
] as const;
export const LANGUAGE_LABELS = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  java: 'Java',
  c: 'C',
  cpp: 'C++',
  csharp: 'C#',
  go: 'Go',
  rust: 'Rust',
  sql: 'SQL',
  kotlin: 'Kotlin',
} as const;
export const PAGINATION = { defaultPage: 1, defaultLimit: 20, maxLimit: 100 } as const;
export const CONTENT_LIMITS = {
  slug: 80,
  title: 160,
  description: 500,
  markdown: 64 * 1024,
  sourceCode: 128 * 1024,
  exampleText: 16 * 1024,
  constraint: 500,
  complexity: 120,
  tag: 40,
  tags: 20,
  examples: 20,
  constraints: 40,
  solutions: 20,
} as const;
