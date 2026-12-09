import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AdminApp } from '../app/AdminApp';
import { ErrorBoundary } from '../app/ErrorBoundary';
import { readAdminEnvironment } from '../lib/environment';

function renderRoute(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AdminApp />
    </MemoryRouter>,
  );
}

describe('admin routes', () => {
  it('renders the shell and shows unavailable dashboard data', async () => {
    renderRoute();
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeVisible();
    expect(screen.getByRole('navigation', { name: 'Admin navigation' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page');
    for (const metric of [
      'Total topics',
      'Total subtopics',
      'Total problems',
      'Draft problems',
      'Published problems',
    ]) {
      expect(screen.getByText(metric)).toBeVisible();
    }
    expect(screen.getAllByText('Unavailable')).toHaveLength(5);
    expect(screen.getByText('Activity history is unavailable.')).toBeVisible();
    expect(screen.getByText('Deployment tracking is unavailable.')).toBeVisible();
  });

  it('navigates to new problems and marks only that link active', async () => {
    renderRoute('/problems');
    expect(screen.getByRole('link', { name: 'Problems' })).toHaveAttribute('aria-current', 'page');
    const newProblem = screen.getByRole('link', { name: 'New problem' });
    fireEvent.click(newProblem);
    expect(await screen.findByRole('heading', { name: 'New problem' })).toBeVisible();
    expect(newProblem).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Problems' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('provides a recovery link for unknown paths', async () => {
    renderRoute('/missing');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    fireEvent.click(screen.getByRole('link', { name: 'Back to dashboard' }));
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });

  it('has a sign-in placeholder without a credential form', () => {
    renderRoute('/login');
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    expect(screen.getByText(/GitHub sign-in is unavailable/)).toBeVisible();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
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
  it('defaults to a same-origin API and accepts loopback and HTTPS', () => {
    expect(readAdminEnvironment(undefined).apiBaseUrl).toBe('/api');
    expect(readAdminEnvironment('http://localhost:8787/api/').apiBaseUrl).toBe(
      'http://localhost:8787/api',
    );
    expect(readAdminEnvironment('https://example.com/api/').apiBaseUrl).toBe(
      'https://example.com/api',
    );
  });

  it.each([
    '//example.com/api',
    'http://example.com/api',
    'https://user:pass@example.com',
    'https://example.com?key=demo',
  ])('rejects unsupported or unsafe values (%s)', (value) =>
    expect(() => readAdminEnvironment(value)).toThrow(/VITE_ADMIN_API_BASE_URL/),
  );
});
