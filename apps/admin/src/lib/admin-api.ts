import { useQuery, useQueryClient } from '@tanstack/react-query';
import { readAdminEnvironment } from './environment';
import type { CatalogChanges, CatalogEntry, CatalogRecord } from '@code-library/shared/catalog';

export type Session = { configured: boolean; user: { login: string } | null; csrf?: string };
export type Catalog = {
  revision: string;
  records: CatalogRecord[];
  source: 'local' | 'github';
  writable: boolean;
};
export type UploadPreview = {
  revision: string;
  batchError?: string;
  results: {
    name: string;
    path?: string;
    error?: string;
    entry?: CatalogEntry;
    duplicate?: boolean;
    similarTitle?: boolean;
  }[];
};

export async function adminRequest<T>(path: string, csrf?: string, body?: object): Promise<T> {
  const { apiBaseUrl } = readAdminEnvironment(import.meta.env.VITE_ADMIN_API_BASE_URL);
  const response = await fetch(`${apiBaseUrl}/${path}`, {
    method: body ? 'POST' : 'GET',
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf ?? '' } : {},
    body: body && JSON.stringify(body),
  });
  const value = await response.json().catch(() => null);
  if (!response.ok || !value) {
    const message = typeof value?.error === 'string' ? value.error : value?.error?.message;
    throw new Error(message || 'The admin API is unavailable.');
  }
  return value as T;
}

export function useSession() {
  return useQuery({
    queryKey: ['session'],
    queryFn: () => adminRequest<Session>('auth/session'),
    retry: false,
  });
}

export function useCatalog() {
  return useQuery({
    queryKey: ['catalog'],
    queryFn: () => adminRequest<Catalog>('admin/catalog'),
    retry: false,
  });
}

export function useSaveCatalog(csrf: string) {
  const client = useQueryClient();
  return async (change: CatalogChanges) => {
    await adminRequest('admin/catalog', csrf, change);
    await client.invalidateQueries({ queryKey: ['catalog'] });
  };
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'The request failed.';
}
