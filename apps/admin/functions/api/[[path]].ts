interface AdminApiContext {
  request: Request;
  env: {
    ADMIN_ORIGIN?: string;
    ADMIN_API?: { fetch(request: Request): Promise<Response> };
  };
}

export function onRequest({ request, env }: AdminApiContext) {
  if (!env.ADMIN_ORIGIN || !env.ADMIN_API) {
    return Response.json(
      { error: 'The admin API is unavailable on this deployment.' },
      {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      },
    );
  }
  if (new URL(request.url).origin !== env.ADMIN_ORIGIN) {
    return Response.json(
      { error: 'Use the production admin address.' },
      {
        status: 403,
        headers: { 'Cache-Control': 'no-store' },
      },
    );
  }

  return env.ADMIN_API.fetch(request);
}
