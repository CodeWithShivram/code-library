# Security

Step 1.7 exposes only public health and version information. The Worker
validates configuration, limits request bodies, allows one exact CORS origin,
and returns generic internal errors with a request ID. Structured logs
omit request URLs, headers, bodies, and environment values. CORS is a browser
policy. Future private routes still require authentication and authorization.
Plan service-level rate limiting before exposing an admin API.

Shared modules use browser-compatible code and carry no provider credentials.
The published problem schema rejects private fields. Publication-ready
validation and projection are schema operations. Route authorization,
Markdown sanitization, and draft storage isolation remain application
responsibilities. Tests use synthetic data and start the Worker locally.
Keep environment overrides, PEM keys, Wrangler state, and Playwright reports
and traces out of Git.

## Identity, sessions, and requests

- Use a dedicated GitHub App OAuth flow for login with no repository
  installation or write permissions. Validate a single-use, short-lived
  state and use S256 PKCE. Register one exact HTTPS callback per environment
  and allow only known post-login destinations.
- Fetch GitHub's numeric account ID server-side and compare it to
  `AUTHORIZED_GITHUB_ACCOUNT_ID`. Discard the login token after identity
  verification. Recheck the authorized ID on protected requests.
- Use an opaque random session cookie with a hashed server-side session ID
  in D1. Use `Secure`, `HttpOnly`, `SameSite=Lax`, `Path=/`, and a
  host-only `__Host-` cookie in production. Set idle and absolute expiry,
  rotate on login, and revoke on logout.
- Use the same-origin Pages proxy. Validate the exact Origin and require a
  session-bound CSRF token for mutations, including logout. Disable CORS by
  default. If a separate local origin is needed, allow only an explicit
  origin and required credentials, methods, and headers. Disable caching of
  API, callback, and session responses.

## Publishing permissions

Use a separate GitHub App installation scoped to the one approved repository.
The Worker mints short-lived installation tokens for distinct operations.
Allow Contents write only for publishing, and Actions read for deployment
tracking where required. Keep Workflow write and all administration
permissions disabled. Use fixed owner, repo, branch, and content path
allowlists. GitHub permissions apply at repository scope, so worker-side path
checks and publishing credential isolation remain necessary. Verify repository
rules and the non-force write path before launch. Use a separate, narrowly
scoped GitHub Actions job identity for Pages deployment.
[GitHub App token and permission guidance](https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/best-practices-for-creating-a-github-app)

## Content and operations

- Validate all request bodies, frontmatter, references, and publish output
  with shared schemas. Use parameterized D1 queries. Generate paths from
  validated slugs beneath allowlisted content roots. Reject absolute paths,
  traversal, unexpected extensions, aliases, and duplicate targets.
- Use the same Markdown rules in preview and production. Disable raw HTML,
  sanitize rendered output, restrict URL protocols, and display solution code
  as escaped text or highlighted code. Never execute or compile uploaded
  solutions. Use a restrictive content security policy.
- Initially cap bulk uploads at 20 Markdown files, 256 KiB per file, and
  2 MiB per request. Reject oversized input before parsing, bound Markdown
  and YAML parser complexity, and verify limits under Worker runtime quotas.
- Rate-limit login attempts and mutations with bounded state. Confirm
  destructive changes and rollback, and bind the confirmation to the
  validated revision. Audit actor ID, action, object ID, result, timestamp,
  and correlation ID. Exclude content bodies, credentials, session IDs, and
  OAuth material from logs.
- Use Worker secret bindings for production secrets and ignored local
  `.dev.vars` for local values. Keep secrets out of Git, CI logs, rendered
  artifacts, and frontend bundles. Revoke exposed tokens, rotate affected
  secrets, invalidate sessions, and review publish history after an incident.
