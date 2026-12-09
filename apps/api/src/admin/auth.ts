import { Hono } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { readEnvironment } from '../config/environment';
import type { AdminBindings, AdminContext, Session } from './types';

const SESSION_SECONDS = 8 * 60 * 60;
const IDLE_MS = 60 * 60 * 1000;
const STATE_SECONDS = 10 * 60;
const encoder = new TextEncoder();
const opaque = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
const hash = async (value: string) =>
  new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
const hashKey = async (value: string) =>
  Array.from(await hash(value), (byte) => byte.toString(16).padStart(2, '0')).join('');

function authConfig(env: AdminBindings) {
  const config = readEnvironment(env);
  if (
    !config ||
    !env.ADMIN_DB ||
    !env.GITHUB_OAUTH_CLIENT_ID ||
    !env.GITHUB_OAUTH_CLIENT_SECRET ||
    !/^[1-9]\d*$/.test(env.AUTHORIZED_GITHUB_ACCOUNT_ID ?? '') ||
    !Number.isSafeInteger(Number(env.AUTHORIZED_GITHUB_ACCOUNT_ID))
  )
    return null;
  const secure = new URL(config.adminOrigin).protocol === 'https:';
  return {
    ...config,
    secure,
    sessionCookie: secure ? '__Host-codelibrary-session' : 'codelibrary-local-session',
    stateCookie: secure ? '__Host-codelibrary-state' : 'codelibrary-local-state',
    cookieOptions: { path: '/', httpOnly: true, sameSite: 'Lax' as const, secure },
    db: env.ADMIN_DB,
    clientId: env.GITHUB_OAUTH_CLIENT_ID,
    secret: env.GITHUB_OAUTH_CLIENT_SECRET,
    userId: Number(env.AUTHORIZED_GITHUB_ACCOUNT_ID),
    callback: `${config.adminOrigin}/api/auth/github/callback`,
  };
}

export async function sessionFor(context: AdminContext) {
  const config = authConfig(context.env);
  if (!config) return null;
  const token = getCookie(context, config.sessionCookie);
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;
  const key = await hashKey(token);
  const now = Date.now();
  const session = await config.db
    .prepare(
      'SELECT account_id AS accountId, login, csrf, idle_until AS idleUntil FROM admin_sessions WHERE id = ? AND expires_at > ? AND idle_until > ? AND account_id = ?',
    )
    .bind(key, now, now, config.userId)
    .first<Session & { idleUntil: number }>();
  if (session && session.idleUntil - now < IDLE_MS / 2) {
    await config.db
      .prepare(
        'UPDATE admin_sessions SET idle_until = MIN(expires_at, ?) WHERE id = ? AND idle_until > ?',
      )
      .bind(now + IDLE_MS, key, now)
      .run();
  }
  return session && { ...session, key };
}

export function authorizeMutation(context: AdminContext, session: Session) {
  const config = authConfig(context.env);
  return (
    context.req.header('Origin') === config?.adminOrigin &&
    context.req.header('X-CSRF-Token') === session.csrf
  );
}

export const auth = new Hono<{ Bindings: AdminBindings }>();

auth.get('/session', async (context) => {
  const session = await sessionFor(context);
  return context.json(
    session
      ? { configured: true, user: { login: session.login }, csrf: session.csrf }
      : { configured: Boolean(authConfig(context.env)), user: null },
  );
});

auth.get('/github', async (context) => {
  const config = authConfig(context.env);
  if (!config) return context.json({ error: 'GitHub sign-in is not configured.' }, 503);

  // A host-only state cookie must be set on the host that receives the callback.
  const host = context.req.header('X-CodeLibrary-Admin-Host') || new URL(context.req.url).host;
  if (
    config.environment === 'development' &&
    !config.secure &&
    host !== new URL(config.adminOrigin).host
  ) {
    return context.redirect(`${config.adminOrigin}/api/auth/github`);
  }

  const state = opaque();
  const verifier = opaque();
  await config.db.batch([
    config.db.prepare('DELETE FROM oauth_states WHERE expires_at <= ?').bind(Date.now()),
    config.db
      .prepare('INSERT INTO oauth_states (id, verifier, expires_at) VALUES (?, ?, ?)')
      .bind(await hashKey(state), verifier, Date.now() + STATE_SECONDS * 1000),
  ]);
  setCookie(context, config.stateCookie, state, { ...config.cookieOptions, maxAge: STATE_SECONDS });
  const destination = new URL('https://github.com/login/oauth/authorize');
  destination.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.callback,
    state,
    code_challenge: btoa(String.fromCharCode(...(await hash(verifier))))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/, ''),
    code_challenge_method: 'S256',
    allow_signup: 'false',
  }).toString();
  return context.redirect(destination.href);
});

auth.get('/github/callback', async (context) => {
  const config = authConfig(context.env);
  if (!config) return context.json({ error: 'GitHub sign-in is not configured.' }, 503);
  const denied = () => context.redirect(`${config.adminOrigin}/login?error=github`);
  const state = context.req.query('state');
  const code = context.req.query('code');
  const stateCookie = getCookie(context, config.stateCookie);
  deleteCookie(context, config.stateCookie, config.cookieOptions);
  if (
    !state ||
    !code ||
    code.length > 512 ||
    !/^[0-9a-f]{64}$/.test(state) ||
    state !== stateCookie
  )
    return denied();
  const attempt = await config.db
    .prepare('DELETE FROM oauth_states WHERE id = ? AND expires_at > ? RETURNING verifier')
    .bind(await hashKey(state), Date.now())
    .first<{ verifier: string }>();
  if (!attempt) return denied();

  try {
    const exchange = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      redirect: 'manual',
      headers: { Accept: 'application/json' },
      body: new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.secret,
        code,
        redirect_uri: config.callback,
        code_verifier: attempt.verifier,
      }),
    });
    if (!exchange.ok) return denied();
    const { access_token: token } = await exchange.json<{ access_token?: string }>();
    if (!token) return denied();
    const identity = await fetch('https://api.github.com/user', {
      redirect: 'manual',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'CodeLibrary',
      },
    });
    if (!identity.ok) return denied();
    const user = await identity.json<{ id?: number; login?: string }>();
    if (user.id !== config.userId || typeof user.login !== 'string') return denied();
    const sessionToken = opaque();
    const previous = await sessionFor(context);
    const statements = [
      config.db
        .prepare('DELETE FROM admin_sessions WHERE expires_at <= ? OR idle_until <= ? OR id = ?')
        .bind(Date.now(), Date.now(), previous?.key ?? ''),
      config.db
        .prepare(
          'INSERT INTO admin_sessions (id, account_id, login, csrf, expires_at, idle_until) VALUES (?, ?, ?, ?, ?, ?)',
        )
        .bind(
          await hashKey(sessionToken),
          user.id,
          user.login,
          opaque(),
          Date.now() + SESSION_SECONDS * 1000,
          Date.now() + IDLE_MS,
        ),
    ];
    await config.db.batch(statements);
    setCookie(context, config.sessionCookie, sessionToken, {
      ...config.cookieOptions,
      maxAge: SESSION_SECONDS,
    });
    return context.redirect(config.adminOrigin);
  } catch {
    return denied();
  }
});

auth.post('/logout', async (context) => {
  const config = authConfig(context.env);
  const session = await sessionFor(context);
  if (!config || !session) return context.json({ error: 'Sign in required.' }, 401);
  if (!authorizeMutation(context, session))
    return context.json({ error: 'Request rejected.' }, 403);
  await config.db.prepare('DELETE FROM admin_sessions WHERE id = ?').bind(session.key).run();
  deleteCookie(context, config.sessionCookie, config.cookieOptions);
  return context.json({ ok: true });
});
