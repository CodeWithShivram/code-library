import { Hono } from 'hono';
import { API_VERSION } from '@code-library/shared/constants';
import type {
  ApiErrorCode,
  ApiErrorResponse,
  ApiSuccess,
  HealthData,
  VersionData,
  RequestId,
} from '@code-library/shared/api';
import type { Context } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { secureHeaders } from 'hono/secure-headers';
import metadata from '../package.json';
import { readEnvironment } from './config/environment';
import { auth } from './admin/auth';
import { adminCatalog } from './admin/catalog';
import type { AdminBindings } from './admin/types';

export const MAX_BODY_BYTES = 16 * 1024;

type RequestLog = {
  event: 'http_request';
  requestId: RequestId;
  method: string;
  status: number;
  durationMs: number;
};

type ApiContext = {
  Bindings: AdminBindings;
  Variables: { requestId: RequestId; config: NonNullable<ReturnType<typeof readEnvironment>> };
};

const logMethods = new Set(['GET', 'HEAD', 'OPTIONS', 'POST', 'PUT', 'PATCH', 'DELETE']);

function success<T extends object>(context: Context<ApiContext>, data: T) {
  const response = {
    success: true,
    data,
    requestId: context.get('requestId'),
  } satisfies ApiSuccess<T>;
  return context.json(response, 200);
}

function failure(
  context: Context<ApiContext>,
  status: 403 | 404 | 413 | 500 | 503,
  code: ApiErrorCode,
  message: string,
) {
  const response = {
    success: false,
    error: { code, message },
    requestId: context.get('requestId'),
  } satisfies ApiErrorResponse;
  return context.json(response, status);
}

export function createApp(
  writeLog: (record: RequestLog) => void = (record) => console.info(JSON.stringify(record)),
) {
  const app = new Hono<ApiContext>();

  app.use('*', async (context, next) => {
    const start = performance.now();
    const requestId = crypto.randomUUID();
    const method = context.req.method;
    context.set('requestId', requestId);
    context.header('X-Request-Id', requestId);
    context.header('Cache-Control', 'no-store');

    await next();

    writeLog({
      event: 'http_request',
      requestId,
      method: logMethods.has(method) ? method : 'OTHER',
      status: context.res.status,
      durationMs: Math.max(0, Math.round(performance.now() - start)),
    });
  });

  app.use(
    '*',
    secureHeaders({
      contentSecurityPolicy: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] },
      referrerPolicy: 'no-referrer',
      xFrameOptions: 'DENY',
    }),
  );

  app.use('*', async (context, next) => {
    const config = readEnvironment(context.env);
    if (!config) return failure(context, 503, 'CONFIGURATION_ERROR', 'The API is unavailable.');

    context.set('config', config);
    const origin = context.req.header('Origin');
    if (origin && origin !== config.adminOrigin) {
      context.header('Vary', 'Origin', { append: true });
      return failure(context, 403, 'ORIGIN_FORBIDDEN', 'The request origin is not allowed.');
    }

    return cors({
      origin: (requestOrigin) =>
        requestOrigin === config.adminOrigin ? config.adminOrigin : undefined,
      allowMethods: ['GET', 'HEAD', 'OPTIONS'],
      allowHeaders: ['Content-Type'],
      exposeHeaders: ['X-Request-Id'],
      credentials: false,
    })(context, next);
  });

  const regularBody = bodyLimit({
    maxSize: MAX_BODY_BYTES,
    onError: (context) =>
      failure(context, 413, 'PAYLOAD_TOO_LARGE', 'The request body exceeds the allowed size.'),
  });
  app.use('*', (context, next) =>
    context.req.path.startsWith('/api/admin/') ? next() : regularBody(context, next),
  );

  app.route('/api/auth', auth);
  app.route('/api/admin', adminCatalog);

  const health = (context: Context<ApiContext>) =>
    success(context, { status: 'ok' } satisfies HealthData);
  app.get('/health', health);
  app.get(`/api/${API_VERSION}/health`, health);
  app.get(`/api/${API_VERSION}/version`, (context) => {
    const { applicationName, apiVersion } = context.get('config');
    return success(context, {
      name: applicationName,
      version: metadata.version,
      apiVersion,
    } satisfies VersionData);
  });

  app.notFound((context) =>
    failure(context, 404, 'NOT_FOUND', 'The requested endpoint does not exist.'),
  );
  app.onError((_error, context) =>
    failure(context, 500, 'INTERNAL_ERROR', 'The request could not be completed.'),
  );
  return app;
}
