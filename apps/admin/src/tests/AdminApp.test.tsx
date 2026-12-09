import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AdminApp } from '../app/AdminApp';
import { ErrorBoundary } from '../app/ErrorBoundary';
import { readAdminEnvironment } from '../lib/environment';

function renderRoute(path: string, signedIn = false) {
  const api = vi.fn((url: string) =>
    Promise.resolve(
      Response.json(
        url.endsWith('/auth/session')
          ? {
              configured: true,
              user: signedIn ? { login: 'demo-admin' } : null,
              csrf: signedIn ? 'test-csrf' : undefined,
            }
          : { revision: '0'.repeat(64), records: [], source: 'local', writable: true },
      ),
    ),
  );
  vi.stubGlobal('fetch', api);
  render(
    <MemoryRouter initialEntries={[path]}>
      <AdminApp />
    </MemoryRouter>,
  );
  return api;
}

afterEach(() => vi.unstubAllGlobals());

describe('admin routes', () => {
  it('redirects a signed-out editor to GitHub sign-in without requesting catalog data', async () => {
    const api = renderRoute('/problems');
    const signIn = await screen.findByRole('link', { name: 'Sign in with GitHub' });
    expect(signIn).toHaveAttribute('href', '/api/auth/github');
    expect(api).toHaveBeenCalledTimes(1);
  });

  it('loads real API counts and opens the problem editor for an authenticated admin', async () => {
    renderRoute('/', true);
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeVisible();
    expect(await screen.findAllByText('0')).toHaveLength(4);
    fireEvent.click(screen.getByRole('link', { name: 'Problems' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Add problem' }));
    expect(screen.getByLabelText('Problem statement (Markdown)')).toBeVisible();
    expect(screen.getByLabelText('Source code')).toBeVisible();
  });

  it('provides a recovery link for unknown paths', async () => {
    renderRoute('/missing', true);
    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeVisible();
    fireEvent.click(screen.getByRole('link', { name: 'Back to dashboard' }));
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });
});

it('shows a safe recovery screen when rendering fails', () => {
  function Broken(): never {
    throw new Error('Private failure detail');
  }
  render(
    <ErrorBoundary>
      <Broken />
    </ErrorBoundary>,
    { onCaughtError() {} },
  );
  expect(screen.getByRole('alert')).toHaveTextContent('The admin workspace could not load');
  expect(screen.getByRole('button', { name: 'Reload page' })).toBeVisible();
  expect(screen.queryByText('Private failure detail')).not.toBeInTheDocument();
});

describe('public environment configuration', () => {
  it('uses the same-origin API route', () => {
    expect(readAdminEnvironment(undefined).apiBaseUrl).toBe('/api');
    expect(readAdminEnvironment('/api/').apiBaseUrl).toBe('/api');
  });

  it.each([
    '//example.com/api',
    'http://127.0.0.1:8787/api',
    'https://example.com/api',
    '/another-api',
  ])('rejects unsupported API paths (%s)', (value) =>
    expect(() => readAdminEnvironment(value)).toThrow(/VITE_ADMIN_API_BASE_URL/),
  );
});
