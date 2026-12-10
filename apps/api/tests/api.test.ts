import { exports as worker } from 'cloudflare:workers';
import { describe, expect, it, vi } from 'vitest';
import metadata from '../package.json';
import { generateImport } from '../src/admin/ai-import';
import { createApp, MAX_BODY_BYTES } from '../src/app';
import { readEnvironment } from '../src/config/environment';

const url = 'http://127.0.0.1:8787';
const adminOrigin = 'http://127.0.0.1:5173';
const fixtureApp = () => createApp(() => {});

it('validates a multi-problem Gemini import, reuses taxonomy and labels source code', async () => {
  const now = new Date().toISOString();
  const topic = {
    id: crypto.randomUUID(),
    slug: 'algorithms',
    name: 'Algorithms',
    description: 'Algorithms',
    displayOrder: 0,
    createdAt: now,
    updatedAt: now,
  };
  const subtopic = {
    ...topic,
    id: crypto.randomUUID(),
    topicId: topic.id,
    slug: 'math',
    name: 'Math',
  };
  const code = 'function double(n) {\n  return n * 2;\n}\n';
  const draft = {
    title: 'Double an integer',
    slug: 'double-an-integer',
    topic: { name: 'Algorithms', description: '' },
    subtopic: { name: 'Math', description: '' },
    difficulty: 'easy',
    statement: 'Return twice the input integer.',
    examples: [{ input: '3', output: '6', explanation: '' }],
    constraints: ['The input is an integer.'],
    tags: ['math'],
    extracted: ['title', 'statement'],
    solutions: [
      {
        language: 'javascript',
        sourceCode: code,
        extracted: true,
        explanation: 'Multiply by two.',
        timeComplexity: 'O(1)',
        spaceComplexity: 'O(1)',
      },
    ],
  };
  const fakeGemini = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(
      Response.json({
        candidates: [
          {
            finishReason: 'STOP',
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    problems: [
                      draft,
                      {
                        ...draft,
                        title: 'Triple an integer',
                        slug: 'triple-an-integer',
                        statement: 'Return three times the input integer.',
                        solutions: [
                          { ...draft.solutions[0], sourceCode: code.replace('* 2', '* 3') },
                        ],
                      },
                    ],
                  }),
                },
              ],
            },
          },
        ],
      }),
    )
    .mockResolvedValueOnce(new Response(null, { status: 429 }));
  vi.stubGlobal('fetch', fakeGemini);
  const env = { GEMINI_API_KEY: 'test-fixture' };
  const input = {
    mode: 'both',
    languages: ['javascript'],
    input: { kind: 'text', text: `${draft.statement}\n${code}` },
  } as const;
  const request = { ...input, languages: [...input.languages] };
  try {
    const imported = await generateImport(env, request, [
      { kind: 'topic', path: 'content/topics/algorithms.md', data: topic },
      { kind: 'subtopic', path: 'content/subtopics/algorithms/math.md', data: subtopic },
    ]);
    expect(imported.topics).toEqual([]);
    expect(imported.subtopics).toEqual([]);
    expect(imported.problems).toHaveLength(2);
    expect(imported.problems[0]).toMatchObject({
      problem: { topicId: topic.id, subtopicId: subtopic.id, solutions: [{ sourceCode: code }] },
      sourceFields: ['statement'],
      sourceLanguages: ['javascript'],
    });
    expect(imported.problems[1]).toMatchObject({ sourceFields: [], sourceLanguages: [] });
    await expect(generateImport(env, request, [])).rejects.toMatchObject({ status: 429 });
  } finally {
    vi.unstubAllGlobals();
  }
});

describe('Worker entry point', () => {
  it.each(['/health', '/api/v1/health'])('reports availability at %s', async (path) => {
    const response = await worker.default.fetch(url + path);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      success: true,
      data: { status: 'ok' },
      requestId: response.headers.get('X-Request-Id'),
    });
  });

  it('reports the package and API version', async () => {
    const response = await worker.default.fetch(url + '/api/v1/version');
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      success: true,
      data: { name: 'CodeLibrary API', version: metadata.version, apiVersion: 'v1' },
      requestId: response.headers.get('X-Request-Id'),
    });
  });

  it('returns a structured 404 with the same request ID as the response header', async () => {
    const response = await worker.default.fetch(url + '/nonexistent');
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      success: false,
      error: { code: 'NOT_FOUND', message: 'The requested endpoint does not exist.' },
      requestId: response.headers.get('X-Request-Id'),
    });
  });

  it('replaces incoming request IDs and generates a different UUID for each request', async () => {
    const first = await worker.default.fetch(url + '/health', {
      headers: { 'X-Request-Id': 'provided-by-client' },
    });
    const second = await worker.default.fetch(url + '/health');
    const id = first.headers.get('X-Request-Id');
    expect(id).toMatch(/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
    expect(id).not.toBe(second.headers.get('X-Request-Id'));
    expect(await first.json()).toMatchObject({ requestId: id });
  });

  it('allows the configured origin without credentialed CORS', async () => {
    const response = await worker.default.fetch(url + '/health', {
      headers: { Origin: adminOrigin },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(adminOrigin);
    expect(response.headers.get('Access-Control-Allow-Credentials')).toBeNull();
    expect(response.headers.get('Access-Control-Expose-Headers')).toContain('X-Request-Id');
  });

  it('rejects an unconfigured origin without granting CORS access', async () => {
    const response = await worker.default.fetch(url + '/health', {
      headers: { Origin: 'https://example.com' },
    });
    expect(response.status).toBe(403);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull();
    expect(await response.json()).toMatchObject({
      success: false,
      error: { code: 'ORIGIN_FORBIDDEN' },
    });
  });

  it('answers allowed preflights with bounded methods and headers', async () => {
    const response = await worker.default.fetch(url + '/api/v1/health', {
      method: 'OPTIONS',
      headers: {
        Origin: adminOrigin,
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'Content-Type, X-Arbitrary',
      },
    });
    expect(response.status).toBe(204);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe(adminOrigin);
    expect(response.headers.get('Access-Control-Allow-Methods')?.split(/,\s*/)).toEqual([
      'GET',
      'HEAD',
      'OPTIONS',
    ]);
    expect(response.headers.get('Access-Control-Allow-Headers')).toBe('Content-Type');
    expect(await response.text()).toBe('');
  });

  it('rejects preflight from an unapproved origin', async () => {
    const response = await worker.default.fetch(url + '/health', {
      method: 'OPTIONS',
      headers: { Origin: 'null', 'Access-Control-Request-Method': 'GET' },
    });
    expect(response.status).toBe(403);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull();
  });

  it.each(['/health', '/nonexistent'])('sets defensive headers at %s', async (path) => {
    const response = await worker.default.fetch(url + path);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(response.headers.get('X-Frame-Options')).toBe('DENY');
    expect(response.headers.get('Content-Security-Policy')).toContain("default-src 'none'");
    expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull();
    expect(response.headers.get('Vary')).toContain('Origin');
  });
});

describe('request handling in workerd', () => {
  it('rejects oversized declared request bodies', async () => {
    const response = await fixtureApp().request(url + '/oversized', {
      method: 'POST',
      headers: { 'Content-Length': String(MAX_BODY_BYTES + 1) },
      body: 'x'.repeat(MAX_BODY_BYTES + 1),
    });
    expect(response.status).toBe(413);
    expect(await response.json()).toMatchObject({
      success: false,
      error: { code: 'PAYLOAD_TOO_LARGE' },
    });
  });

  it('bounds streamed bodies that have no content length', async () => {
    const fixture = fixtureApp();
    fixture.post('/consume', async (context) => context.text(await context.req.text()));
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(MAX_BODY_BYTES));
        controller.enqueue(new Uint8Array(1));
        controller.close();
      },
    });
    const response = await fixture.request(url + '/consume', { method: 'POST', body });
    expect(response.status).toBe(413);
  });

  it('returns a sanitized 500 and logs only request metadata', async () => {
    const events: unknown[] = [];
    const fixture = createApp((event) => events.push(event));
    fixture.post('/failure', () => {
      throw new Error('fixture private stack detail');
    });
    const response = await fixture.request(url + '/failure?code=fixture-query-value', {
      method: 'POST',
      headers: { Authorization: 'Bearer fixture-header-value', Cookie: 'session=fixture-cookie' },
      body: 'fixture-private-body',
    });
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'The request could not be completed.' },
      requestId: response.headers.get('X-Request-Id'),
    });
    expect(events).toEqual([
      {
        event: 'http_request',
        requestId: response.headers.get('X-Request-Id'),
        method: 'POST',
        status: 500,
        durationMs: expect.any(Number),
      },
    ]);
  });

  it('fails safely when production settings are invalid', async () => {
    const response = await fixtureApp().request(url + '/health', undefined, {
      APP_ENV: 'production',
    });
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      success: false,
      error: { code: 'CONFIGURATION_ERROR', message: 'The API is unavailable.' },
    });
  });
});

describe('environment validation', () => {
  it('defaults to local development and accepts explicit production HTTPS URLs', () => {
    expect(readEnvironment()).toMatchObject({ environment: 'development', adminOrigin });
    expect(
      readEnvironment({
        APP_ENV: 'production',
        ADMIN_ORIGIN: 'https://admin.example.com/',
        PUBLIC_WEBSITE_URL: 'https://example.com/code-library/',
      }),
    ).toMatchObject({ environment: 'production', adminOrigin: 'https://admin.example.com' });
  });

  it.each([
    { APP_ENV: 'unexpected' },
    { API_VERSION: 'v2' },
    { APP_NAME: 'Name\nwith newline' },
    { ADMIN_ORIGIN: 'http://example.com' },
    { ADMIN_ORIGIN: 'https://example.com/path' },
    { PUBLIC_WEBSITE_URL: 'https://user:pass@example.com' },
  ])('rejects invalid settings: %j', (bindings) => {
    expect(readEnvironment(bindings)).toBeNull();
  });
});
