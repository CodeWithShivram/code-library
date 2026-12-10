import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { aiImportRequestSchema } from '@code-library/shared/ai-import';
import {
  catalogChangesSchema,
  catalogPath,
  parseCatalogMarkdown,
  readCatalog,
  writeCatalogMarkdown,
  MAX_UPLOAD_FILES,
  MAX_REQUEST_BYTES,
  type CatalogChanges,
  type CatalogEntry,
} from '@code-library/shared/catalog';
import { authorizeMutation, sessionFor } from './auth';
import { generateImport } from './ai-import';
import { CatalogError, openRepository, type Snapshot } from './repository';
import type { AdminBindings } from './types';

export function planChanges(snapshot: Snapshot, { changes }: CatalogChanges) {
  const records = readCatalog(snapshot.files);
  const existing = new Map(records.map((item) => [item.path, item]));
  const paths = new Set<string>();
  const entries = [
    ...records,
    ...changes.flatMap((change) => (change.action === 'save' ? [change.entry] : [])),
  ];
  const files = new Map(snapshot.files.map((file) => [file.path, file]));
  const additions = [];
  const deletions = [];
  for (const change of changes) {
    const current = change.currentPath && existing.get(change.currentPath);
    if (change.currentPath && !current)
      throw new CatalogError('The selected record is no longer present.', 409);
    if (change.action === 'delete') {
      if (paths.has(change.currentPath))
        throw new CatalogError('A file was selected more than once.', 400);
      paths.add(change.currentPath);
      files.delete(change.currentPath);
      deletions.push(change.currentPath);
      continue;
    }
    let path: string;
    try {
      path = catalogPath(change.entry, entries);
    } catch {
      throw new CatalogError('Select an existing parent topic.', 400);
    }
    if (
      current &&
      (current.kind !== change.entry.kind ||
        current.data.id !== change.entry.data.id ||
        path !== current.path)
    ) {
      throw new CatalogError('The ID and file path of an existing record cannot be changed.', 400);
    }
    if ((!current && existing.has(path)) || paths.has(path)) {
      throw new CatalogError('A record already exists at that path.', 409);
    }
    paths.add(path);
    const file = { path, text: writeCatalogMarkdown(change.entry) };
    additions.push(file);
    files.set(path, file);
  }
  try {
    readCatalog([...files.values()]);
  } catch (error) {
    throw new CatalogError(error instanceof Error ? error.message : 'Invalid catalog change.', 400);
  }
  return { additions, deletions };
}

export const adminCatalog = new Hono<{ Bindings: AdminBindings }>();

adminCatalog.use('*', async (context, next) => {
  const session = await sessionFor(context);
  if (!session) return context.json({ error: 'Sign in required.' }, 401);
  if (context.req.method !== 'GET' && !authorizeMutation(context, session)) {
    return context.json({ error: 'Request rejected.' }, 403);
  }
  await next();
});

adminCatalog.use(
  '*',
  bodyLimit({
    maxSize: MAX_REQUEST_BYTES,
    onError: (context) => context.json({ error: 'The request exceeds 2 MiB.' }, 413),
  }),
);

adminCatalog.onError((error, context) =>
  error instanceof CatalogError
    ? context.json({ error: error.message }, error.status)
    : context.json(
        { error: 'The catalog is unavailable. Check its configuration and Markdown files.' },
        503,
      ),
);

adminCatalog.get('/catalog', async (context) => {
  const repository = openRepository(context.env);
  const snapshot = await repository.read();
  return context.json({
    revision: snapshot.revision,
    records: readCatalog(snapshot.files),
    source: context.env.CONTENT_SOURCE === 'github' ? 'github' : 'local',
    writable: repository.writable,
  });
});

adminCatalog.get('/catalog/template', async (context) => {
  const snapshot = await openRepository(context.env).read();
  const parents = readCatalog(snapshot.files).find((record) => record.kind === 'subtopic');
  if (!parents) return context.json({ error: 'Create a topic and subtopic first.' }, 400);
  const now = new Date().toISOString();
  const text = writeCatalogMarkdown({
    kind: 'problem',
    data: {
      id: crypto.randomUUID(),
      slug: 'sample-practice-problem',
      title: 'Sample practice problem',
      topicId: parents.data.topicId,
      subtopicId: parents.data.id,
      createdAt: now,
      updatedAt: now,
      difficulty: 'easy',
      tags: ['practice'],
      examples: [
        { input: '2', output: '4' },
        { input: '5', output: '10' },
      ],
      constraints: ['The input is an integer between 0 and 100.'],
      statement: 'Given an integer `n`, return twice its value.\n',
      solutions: [
        {
          id: crypto.randomUUID(),
          language: 'javascript',
          sourceCode: 'function double(n) {\n  return n * 2;\n}\n',
          explanation: 'Multiply the input by two.',
          timeComplexity: 'O(1)',
          spaceComplexity: 'O(1)',
        },
      ],
    },
  });
  return context.text(text, 200, {
    'Content-Type': 'text/markdown; charset=utf-8',
    'Content-Disposition': 'attachment; filename="sample-problem.md"',
    'X-Content-Type-Options': 'nosniff',
  });
});

adminCatalog.post('/catalog/import-ai', async (context) => {
  const input = aiImportRequestSchema.safeParse(await context.req.json().catch(() => null));
  if (!input.success)
    return context.json(
      { error: 'Check the input format, file size and selected languages.' },
      400,
    );
  const snapshot = await openRepository(context.env).read();
  return context.json(await generateImport(context.env, input.data, readCatalog(snapshot.files)));
});

adminCatalog.post('/catalog/preview', async (context) => {
  const body: unknown = await context.req.json().catch(() => null);
  if (
    !body ||
    typeof body !== 'object' ||
    !('files' in body) ||
    !Array.isArray(body.files) ||
    !body.files.length ||
    body.files.length > MAX_UPLOAD_FILES
  ) {
    return context.json({ error: 'Select between 1 and 20 Markdown files.' }, 400);
  }
  const snapshot = await openRepository(context.env).read();
  const existing = readCatalog(snapshot.files);
  const importedAt = new Date().toISOString();
  const results = body.files.map(
    (file: unknown): { name: string; entry?: CatalogEntry; error?: string } => {
      if (
        !file ||
        typeof file !== 'object' ||
        !('name' in file) ||
        !('text' in file) ||
        typeof file.name !== 'string' ||
        !/\.md$/i.test(file.name) ||
        typeof file.text !== 'string'
      ) {
        return { name: 'Invalid file', error: 'Choose a Markdown file.' };
      }
      const name = file.name.slice(0, 160);
      try {
        const entry = parseCatalogMarkdown(file.text);
        return {
          name,
          entry:
            entry.kind === 'problem' ? { ...entry, data: { ...entry.data, importedAt } } : entry,
        };
      } catch (error) {
        return { name, error: error instanceof Error ? error.message : 'Invalid Markdown.' };
      }
    },
  );
  const uploaded = results.flatMap(({ entry }) => (entry ? [entry] : []));
  const problems = [...existing, ...uploaded].filter((entry) => entry.kind === 'problem');
  const reviewed = results.map((result) => {
    const { entry } = result;
    if (!entry) return result;
    try {
      const path = catalogPath(entry, [...existing, ...uploaded]);
      const duplicate =
        existing.some(
          (record) =>
            record.path === path ||
            (record.kind === entry.kind &&
              record.data.id.toLowerCase() === entry.data.id.toLowerCase()),
        ) ||
        uploaded.some(
          (other) =>
            other !== entry &&
            other.kind === entry.kind &&
            (other.data.id.toLowerCase() === entry.data.id.toLowerCase() ||
              (other.data.slug === entry.data.slug &&
                (entry.kind !== 'subtopic' ||
                  ('topicId' in other.data && other.data.topicId === entry.data.topicId)))),
        );
      const similarTitle =
        entry.kind === 'problem' &&
        problems.some(
          (problem) =>
            problem !== entry &&
            problem.data.title.trim().toLowerCase() === entry.data.title.trim().toLowerCase(),
        );
      return { ...result, path, duplicate, similarTitle };
    } catch {
      return { ...result, error: 'The subtopic requires an existing or uploaded parent topic.' };
    }
  });
  let batchError: string | undefined;
  if (
    reviewed.every(
      (result) => result.entry && !result.error && !('duplicate' in result && result.duplicate),
    )
  ) {
    try {
      planChanges(snapshot, {
        revision: snapshot.revision,
        confirmed: true,
        changes: uploaded.map((entry) => ({ action: 'save', entry })),
      });
    } catch (error) {
      batchError = error instanceof Error ? error.message : 'The upload is invalid.';
    }
  }
  return context.json({ revision: snapshot.revision, results: reviewed, batchError });
});

adminCatalog.post('/catalog', async (context) => {
  const parsed = catalogChangesSchema.safeParse(await context.req.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return context.json(
      { error: `${issue.path.join('.') || 'Catalog change'}: ${issue.message}` },
      400,
    );
  }
  const repository = openRepository(context.env);
  if (!repository.writable) return context.json({ error: 'GitHub publishing is disabled.' }, 403);
  const snapshot = await repository.read();
  if (snapshot.revision !== parsed.data.revision)
    return context.json({ error: 'The catalog changed. Reload before saving.' }, 409);
  const patch = planChanges(snapshot, parsed.data);
  await repository.save(snapshot.revision, patch);
  return context.json({ ok: true });
});
