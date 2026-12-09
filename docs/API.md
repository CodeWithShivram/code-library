# Local Worker API

The API workspace uses Hono 5.0.0, Wrangler 4.171.1, TypeScript 6.0.3,
Vitest 5.1.2, and the Cloudflare Vitest plugin 1.10.4. The entry point
delegates to `createApp` in `apps/api/src/app.ts`.

Run `npm run dev:api` from the repository root. Wrangler listens on loopback
at `http://127.0.0.1:8787`. Use `npm run check:api` to generate ignored
runtime typings and check TypeScript, `npm run test:api` for Workers runtime
tests, and `npm run build:api` for a dry-run bundle in `apps/api/dist/`.

## Endpoints and responses

| Endpoint | Success data |
| --- | --- |
| `GET /health` | `{"status":"ok"}` |
| `GET /api/v1/health` | `{"status":"ok"}` |
| `GET /api/v1/version` | Configured application name, package version, and API version |

Success returns HTTP 200 with `{"success":true,"data":{...},"requestId":"..."}`.
Errors return `{"success":false,"error":{"code":"...","message":"..."},"requestId":"..."}`
with the relevant HTTP status. Unknown routes return 404, rejected CORS
origins 403, oversized bodies 413, unexpected failures 500, and invalid
environment configuration 503. Accepted CORS preflights return 204.
The server generates a unique request ID and mirrors it in `X-Request-Id`.
Health covers the API handler because no database is configured.

The Worker uses response types and defaults from `@code-library/shared`.
The shared API exports provide strict schemas for success and error envelopes,
health, version, and UUID v4 request IDs. Playwright validates live response
bodies and checks their IDs against `X-Request-Id`. Shared pagination contracts
accept positive decimal query parameters and cap the limit at 100. Paginated
routes remain future work.

## Configuration

Local defaults come from `apps/api/wrangler.jsonc`. Use the optional ignored
`apps/api/.dev.vars` for overrides. The example contains public settings.

| Variable | Local default |
| --- | --- |
| `APP_ENV` | `development`. Also accepts `test` or `production`. |
| `APP_NAME` | `CodeLibrary API` |
| `API_VERSION` | `v1` |
| `ADMIN_ORIGIN` | `http://127.0.0.1:5173`. One exact origin with no path. |
| `PUBLIC_WEBSITE_URL` | `http://127.0.0.1:4321`. A site path is supported. |

Production requires configured HTTPS URLs. Local HTTP is restricted to
loopback. The Worker returns a generic error when configuration is invalid.

## Security boundary

The Worker sends defensive response headers and `Cache-Control: no-store`.
CORS grants the configured origin read access without credentials. Request
bodies are limited to 16 KiB. Logs contain the request ID, recognized HTTP
method, status, and duration. They omit URLs, headers, bodies, and secrets.
OAuth, private routes, D1, CSRF, rate limiting, and publishing remain future
work. Planned credential names appear in the root `.env.example`. This
foundation requires no credentials or cloud resources.
