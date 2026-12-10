import { isCatalogPath, type CatalogFile } from '@code-library/shared/catalog';
import type { AdminBindings } from './types';

export type Snapshot = { revision: string; files: CatalogFile[] };
export type Patch = { additions: CatalogFile[]; deletions: string[] };
type Repository = {
  read(): Promise<Snapshot>;
  save(revision: string, patch: Patch): Promise<void>;
  writable: boolean;
};
export class CatalogError extends Error {
  constructor(
    message: string,
    readonly status: 400 | 403 | 409 | 422 | 429 | 502 | 503,
  ) {
    super(message);
  }
}

const owner = 'CodeWithShivram';
const repo = 'code-library';
const branch = 'main';
const repoUrl = `/repos/${owner}/${repo}`;
const encoder = new TextEncoder();
const oidPattern = /^[a-f0-9]{40}$/;

function base64(bytes: Uint8Array) {
  let text = '';
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    text += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }
  return btoa(text);
}
const url64 = (bytes: Uint8Array) =>
  base64(bytes).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');

function sequence(tag: number, bytes: number[]) {
  const length = bytes.length;
  const sizes: number[] = [];
  for (let remaining = length; remaining > 0; remaining >>>= 8) sizes.unshift(remaining & 255);
  return [tag, ...(length < 128 ? [length] : [128 | sizes.length, ...sizes]), ...bytes];
}

async function signApp(id: string, pem: string) {
  const normalized = pem.replaceAll('\\n', '\n');
  const match = /-----BEGIN (RSA PRIVATE KEY|PRIVATE KEY)-----([\s\S]+?)-----END \1-----/.exec(
    normalized,
  );
  if (!match) throw new CatalogError('The Publisher App key must be a PEM private key.', 503);
  const bytes = Array.from(atob(match[2].replace(/\s/g, '')), (character) =>
    character.charCodeAt(0),
  );
  const pkcs8 =
    match[1] === 'RSA PRIVATE KEY'
      ? sequence(48, [
          2,
          1,
          0,
          48,
          13,
          6,
          9,
          42,
          134,
          72,
          134,
          247,
          13,
          1,
          1,
          1,
          5,
          0,
          ...sequence(4, bytes),
        ])
      : bytes;
  const key = await crypto.subtle.importKey(
    'pkcs8',
    Uint8Array.from(pkcs8),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const now = Math.floor(Date.now() / 1000);
  const segments = [
    JSON.stringify({ alg: 'RS256', typ: 'JWT' }),
    JSON.stringify({ iss: id, iat: now - 60, exp: now + 540 }),
  ];
  const payload = segments.map((segment) => url64(encoder.encode(segment))).join('.');
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, encoder.encode(payload));
  return `${payload}.${url64(new Uint8Array(signature))}`;
}

async function github<T>(path: string, token: string, body?: object): Promise<T> {
  const response = await fetch(`https://api.github.com${path}`, {
    method: body ? 'POST' : 'GET',
    redirect: 'manual',
    headers: {
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      'User-Agent': 'CodeLibrary',
    },
    body: body && JSON.stringify(body),
  });
  if (!response.ok)
    throw new CatalogError(
      'GitHub did not accept the repository request. Check the app installation and branch rules.',
      502,
    );
  return response.json<T>();
}

function githubRepository(env: AdminBindings): Repository {
  const {
    GITHUB_APP_ID: id,
    GITHUB_INSTALLATION_ID: installation,
    GITHUB_APP_PRIVATE_KEY: key,
  } = env;
  if (!id || !installation || !key || !/^\d+$/.test(id) || !/^\d+$/.test(installation)) {
    throw new CatalogError('The GitHub Publisher App is not configured.', 503);
  }
  const writable = env.GITHUB_PUBLISH_ENABLED === 'true';
  async function authenticate(contents: 'read' | 'write') {
    const jwt = await signApp(id!, key!);
    const result = await github<{ token: string }>(
      `/app/installations/${installation}/access_tokens`,
      jwt,
      {
        repositories: [repo],
        permissions: { contents },
      },
    );
    return result.token;
  }
  async function head(token: string) {
    const ref = await github<{ object: { sha: string } }>(
      `${repoUrl}/git/ref/heads/${branch}`,
      token,
    );
    if (!oidPattern.test(ref.object.sha))
      throw new CatalogError('GitHub returned an invalid branch revision.', 502);
    return ref.object.sha;
  }
  return {
    writable,
    async read() {
      const token = await authenticate('read');
      const revision = await head(token);
      const commit = await github<{ tree: { sha: string } }>(
        `${repoUrl}/git/commits/${revision}`,
        token,
      );
      if (!oidPattern.test(commit.tree.sha))
        throw new CatalogError('GitHub returned an invalid tree.', 502);
      const tree = await github<{
        truncated: boolean;
        tree: { path: string; type: string; mode: string; sha: string }[];
      }>(`${repoUrl}/git/trees/${commit.tree.sha}?recursive=1`, token);
      if (tree.truncated)
        throw new CatalogError('GitHub did not return the complete repository tree.', 502);
      const entries = tree.tree.filter(({ path }) =>
        /^content\/(topics|subtopics|problems)\/.*\.md$/i.test(path),
      );
      const files: CatalogFile[] = [];
      if (
        entries.some(
          ({ path, type, mode, sha }) =>
            !isCatalogPath(path) || type !== 'blob' || mode !== '100644' || !oidPattern.test(sha),
        )
      ) {
        throw new CatalogError('The repository contains an unsupported catalog file.', 502);
      }
      for (let offset = 0; offset < entries.length; offset += 25) {
        const batch = entries.slice(offset, offset + 25);
        const fields = batch
          .map(
            ({ sha }, index) =>
              `file${index}: object(oid: "${sha}") { ... on Blob { text isTruncated } }`,
          )
          .join('\n');
        const result = await github<{
          data?: { repository: Record<string, { text?: string; isTruncated?: boolean }> };
          errors?: unknown[];
        }>('/graphql', token, {
          query: `query { repository(owner: "${owner}", name: "${repo}") { ${fields} } }`,
        });
        for (const [index, file] of batch.entries()) {
          const item = result.data?.repository?.[`file${index}`];
          if (result.errors?.length || typeof item?.text !== 'string' || item.isTruncated) {
            throw new CatalogError('GitHub could not read a complete Markdown file.', 502);
          }
          files.push({ path: file.path, text: item.text });
        }
      }
      return { revision, files };
    },
    async save(revision, patch) {
      if (!writable) throw new CatalogError('GitHub publishing is disabled.', 403);
      if (
        [...patch.additions.map(({ path }) => path), ...patch.deletions].some(
          (path) => !isCatalogPath(path),
        )
      ) {
        throw new CatalogError('Write path is outside the Markdown catalog.', 403);
      }
      const token = await authenticate('write');
      const result = await github<{
        data?: { createCommitOnBranch?: { commit?: { oid: string } } };
      }>('/graphql', token, {
        query:
          'mutation($input: CreateCommitOnBranchInput!) { createCommitOnBranch(input: $input) { commit { oid } } }',
        variables: {
          input: {
            branch: { repositoryNameWithOwner: `${owner}/${repo}`, branchName: branch },
            expectedHeadOid: revision,
            message: { headline: 'Update CodeLibrary Markdown catalog' },
            fileChanges: {
              additions: patch.additions.map(({ path, text }) => ({
                path,
                contents: base64(encoder.encode(text)),
              })),
              deletions: patch.deletions.map((path) => ({ path })),
            },
          },
        },
      });
      if (!result.data?.createCommitOnBranch?.commit?.oid) {
        if ((await head(token)) !== revision)
          throw new CatalogError('The branch changed. Reload before saving.', 409);
        throw new CatalogError(
          'GitHub rejected the commit. Check the branch rules and app permissions.',
          502,
        );
      }
    },
  };
}

export function openRepository(env: AdminBindings): Repository {
  if (env.CONTENT_SOURCE === 'github') return githubRepository(env);
  const token = env.LOCAL_CONTENT_TOKEN;
  if (
    env.CONTENT_SOURCE !== 'local' ||
    env.APP_ENV !== 'development' ||
    !token ||
    !/^[a-f0-9]{64}$/.test(token)
  ) {
    throw new CatalogError('The catalog source is not configured.', 503);
  }
  async function local(body?: object) {
    const response = await fetch('http://127.0.0.1:8789/catalog', {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      method: body ? 'POST' : 'GET',
      body: body && JSON.stringify(body),
      redirect: 'manual',
    }).catch(() => {
      throw new CatalogError('Start the local catalog service.', 503);
    });
    if (response.status === 409)
      throw new CatalogError('Local files changed. Reload before saving.', 409);
    if (!response.ok)
      throw new CatalogError('The local catalog service could not complete the request.', 502);
    return response;
  }
  return {
    writable: true,
    read: async () => (await local()).json<Snapshot>(),
    save: async (revision, patch) => {
      await local({ revision, ...patch });
    },
  };
}
