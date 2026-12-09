import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { cp, lstat, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { createServer, type IncomingMessage } from 'node:http';
import { dirname, join } from 'node:path';
import { parseEnv } from 'node:util';
import { fileURLToPath } from 'node:url';
import {
  isCatalogPath,
  MAX_FILE_BYTES,
  MAX_REQUEST_BYTES,
  MAX_UPLOAD_FILES,
  readCatalog,
  type CatalogFile,
} from '@code-library/shared/catalog';

const vars = new URL('../.dev.vars', import.meta.url);
const config = parseEnv(await readFile(vars, 'utf8'));
if (!/^[a-f0-9]{64}$/.test(config.LOCAL_CONTENT_TOKEN ?? '')) {
  throw new Error('Set LOCAL_CONTENT_TOKEN in apps/api/.dev.vars first.');
}
const auth = Buffer.from(`Bearer ${config.LOCAL_CONTENT_TOKEN}`);
const root = fileURLToPath(new URL('../../../.cache/admin-content/', import.meta.url));
const seed = fileURLToPath(new URL('../../../content/', import.meta.url));
const folders = ['topics', 'subtopics', 'problems'];
await mkdir(dirname(root.replace(/[/\\]$/, '')), { recursive: true });
try {
  if (!(await lstat(root.replace(/[/\\]$/, ''))).isDirectory())
    throw new Error('Unexpected local catalog path.');
} catch (error) {
  if (!(error instanceof Error) || !('code' in error) || error.code !== 'ENOENT') throw error;
  const staging = root.replace(/[/\\]$/, '') + '.seed-' + randomBytes(8).toString('hex');
  await cp(seed, staging, { recursive: true, errorOnExist: true, force: false });
  await rename(staging, root.replace(/[/\\]$/, ''));
}

function diskPath(path: string) {
  if (!isCatalogPath(path)) throw new Error('Invalid catalog path');
  return join(root, ...path.split('/').slice(1));
}
async function filesUnder(relative: string): Promise<CatalogFile[]> {
  const items = await readdir(join(root, relative), { withFileTypes: true });
  const files: CatalogFile[] = [];
  for (const item of items) {
    const path = `${relative}/${item.name}`;
    if (item.isSymbolicLink()) throw new Error('Catalog symlinks are unsupported.');
    if (item.isDirectory()) files.push(...(await filesUnder(path)));
    else if (item.isFile() && /\.md$/i.test(item.name)) {
      const full = `content/${path}`;
      const file = diskPath(full);
      if ((await lstat(file)).size > MAX_FILE_BYTES) throw new Error('Catalog file too large.');
      files.push({ path: full, text: await readFile(file, 'utf8') });
    }
  }
  return files;
}

async function snapshot() {
  for (const folder of folders) {
    if (!(await lstat(join(root, folder))).isDirectory())
      throw new Error('Unexpected catalog directory.');
  }
  const files = (await Promise.all(folders.map(filesUnder)))
    .flat()
    .sort((a, b) => a.path.localeCompare(b.path, 'en'));
  return { files, revision: createHash('sha256').update(JSON.stringify(files)).digest('hex') };
}

async function body(request: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    const bytes = Buffer.from(chunk);
    size += bytes.length;
    if (size > MAX_REQUEST_BYTES * 2) throw new Error('Request too large.');
    chunks.push(bytes);
  }
  const parsed: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
    throw new Error('Invalid request.');
  return parsed as Record<string, unknown>;
}

async function store(file: CatalogFile) {
  const destination = diskPath(file.path);
  const temporary = destination + '.' + randomBytes(8).toString('hex') + '.tmp';
  await mkdir(dirname(destination), { recursive: true });
  try {
    await writeFile(temporary, file.text, { encoding: 'utf8', flag: 'wx' });
    await rename(temporary, destination);
  } finally {
    await rm(temporary, { force: true });
  }
}

let queue = Promise.resolve();
createServer((request, response) => {
  const provided = Buffer.from(request.headers.authorization ?? '');
  if (
    request.url !== '/catalog' ||
    request.headers.origin ||
    provided.length !== auth.length ||
    !timingSafeEqual(provided, auth)
  ) {
    response.writeHead(403).end();
    return;
  }
  function send(status: number, value: object) {
    response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    response.end(JSON.stringify(value));
  }
  // Queue reads as well so the Worker never sees a partially applied batch.
  queue = queue
    .then(async () => {
      const current = await snapshot();
      if (request.method === 'GET') return send(200, current);
      if (request.method !== 'POST') return send(405, {});
      const patch = await body(request);
      if (patch.revision !== current.revision) return send(409, {});
      if (
        !Array.isArray(patch.additions) ||
        !Array.isArray(patch.deletions) ||
        patch.additions.length + patch.deletions.length > MAX_UPLOAD_FILES
      )
        return send(400, {});
      const oldFiles = new Map(current.files.map((file) => [file.path, file.text]));
      const changed = new Map<string, string | null>();
      for (const item of patch.additions) {
        if (
          !item ||
          typeof item.path !== 'string' ||
          !isCatalogPath(item.path) ||
          typeof item.text !== 'string' ||
          Buffer.byteLength(item.text) > MAX_FILE_BYTES ||
          changed.has(item.path)
        )
          return send(400, {});
        changed.set(item.path, item.text);
      }
      for (const path of patch.deletions) {
        if (
          typeof path !== 'string' ||
          !isCatalogPath(path) ||
          !oldFiles.has(path) ||
          changed.has(path)
        )
          return send(400, {});
        changed.set(path, null);
      }
      const combined = new Map(oldFiles);
      for (const [path, text] of changed) {
        if (text === null) combined.delete(path);
        else combined.set(path, text);
      }
      readCatalog([...combined].map(([path, text]) => ({ path, text })));
      const applied: string[] = [];
      try {
        for (const [path, text] of changed) {
          if (text === null) await rm(diskPath(path));
          else await store({ path, text });
          applied.push(path);
        }
      } catch (error) {
        for (const path of applied.reverse()) {
          const original = oldFiles.get(path);
          if (original === undefined) await rm(diskPath(path), { force: true });
          else await store({ path, text: original });
        }
        throw error;
      }
      return send(200, { ok: true });
    })
    .catch(() => {
      send(500, { error: 'Local catalog operation failed.' });
    });
}).listen(8789, '127.0.0.1', () => console.log('Local Markdown catalog ready at 127.0.0.1:8789.'));
