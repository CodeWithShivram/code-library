export function readAdminEnvironment(value: string | undefined) {
  if (value?.trim() && value.trim().replace(/\/+$/, '') !== '/api') {
    throw new Error('VITE_ADMIN_API_BASE_URL must be the same-origin /api path.');
  }
  return { apiBaseUrl: '/api' };
}
