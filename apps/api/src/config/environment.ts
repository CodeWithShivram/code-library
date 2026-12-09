import { APPLICATION_NAME, API_VERSION } from '@code-library/shared/constants';

const defaults = {
  APP_ENV: 'development',
  APP_NAME: `${APPLICATION_NAME} API`,
  API_VERSION,
  ADMIN_ORIGIN: 'http://127.0.0.1:5173',
  PUBLIC_WEBSITE_URL: 'http://127.0.0.1:4321',
} as const;

export type ApiBindings = Partial<Record<keyof typeof defaults, string>>;

function parseUrl(value: string | undefined, production: boolean, originOnly: boolean) {
  const url = value ? URL.parse(value) : null;
  if (!url || url.username || url.password || url.search || url.hash) return null;
  if (originOnly && url.pathname !== '/') return null;
  if (url.protocol === 'https:') return url;
  if (
    !production &&
    url.protocol === 'http:' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
  )
    return url;
  return null;
}

export function readEnvironment(bindings: ApiBindings = {}) {
  const environment = bindings.APP_ENV ?? defaults.APP_ENV;
  if (environment !== 'development' && environment !== 'test' && environment !== 'production')
    return null;

  const production = environment === 'production';
  const applicationName = (bindings.APP_NAME ?? defaults.APP_NAME).trim();
  const apiVersion = bindings.API_VERSION ?? defaults.API_VERSION;
  const admin = parseUrl(
    bindings.ADMIN_ORIGIN ?? (production ? undefined : defaults.ADMIN_ORIGIN),
    production,
    true,
  );
  const publicWebsite = parseUrl(
    bindings.PUBLIC_WEBSITE_URL ?? (production ? undefined : defaults.PUBLIC_WEBSITE_URL),
    production,
    false,
  );

  if (
    !/^[A-Za-z0-9][A-Za-z0-9 -]{0,63}$/.test(applicationName) ||
    apiVersion !== defaults.API_VERSION ||
    !admin ||
    !publicWebsite
  )
    return null;
  return {
    environment,
    applicationName,
    apiVersion,
    adminOrigin: admin.origin,
    publicWebsiteUrl: publicWebsite.href,
  };
}
