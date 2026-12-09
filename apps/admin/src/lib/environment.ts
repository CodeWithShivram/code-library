export function readAdminEnvironment(value: string | undefined) {
  const base = value?.trim().replace(/\/+$/, '') || '/api';
  if (/^\/(?:[\w-]+\/)*[\w-]+$/.test(base)) return { apiBaseUrl: base };

  const url = URL.parse(base);
  const loopback = url && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (
    !url ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !(url.protocol === 'https:' || (url.protocol === 'http:' && loopback))
  ) {
    throw new Error(
      'VITE_ADMIN_API_BASE_URL must be an HTTPS URL, a local HTTP URL, or a same-origin API path.',
    );
  }

  return { apiBaseUrl: url.href.replace(/\/+$/, '') };
}
