import { APPLICATION_NAME } from '@code-library/shared/constants';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import { adminRequest, errorMessage } from '../../lib/admin-api';
import { ThemeToggle } from './ThemeToggle';

const links = [
  ['/', 'Dashboard'],
  ['/topics', 'Topics'],
  ['/subtopics', 'Subtopics'],
  ['/problems', 'Problems'],
  ['/upload', 'Upload'],
  ['/import-ai', 'Import with AI'],
];

export function AdminLayout({ login, csrf }: { login: string; csrf: string }) {
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    setError('');
    try {
      await adminRequest('auth/logout', csrf, {});
      client.removeQueries({ queryKey: ['catalog'] });
      await client.invalidateQueries({ queryKey: ['session'] });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <>
      <a
        className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:p-3"
        href="#main-content"
      >
        Skip to content
      </a>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-panel px-4 py-3 sm:px-7">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="control md:hidden"
            aria-expanded={open}
            aria-controls="admin-nav"
            onClick={() => setOpen(!open)}
          >
            Menu
          </button>
          <span className="font-bold">{APPLICATION_NAME} Admin</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted">{login}</span>
          <ThemeToggle />
        </div>
      </header>
      {error && (
        <p role="alert" className="px-4 py-2">
          {error}
        </p>
      )}
      <div className="min-h-[calc(100vh-4rem)] md:grid md:grid-cols-[13rem_minmax(0,1fr)]">
        <nav
          id="admin-nav"
          aria-label="Admin navigation"
          className={`${open ? 'block' : 'hidden'} border-b border-line bg-panel p-3 md:block md:border-r md:border-b-0`}
        >
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded-md px-3 py-2 text-sm hover:bg-selected ${isActive ? 'bg-selected font-semibold text-accent' : ''}`
              }
            >
              {label}
            </NavLink>
          ))}
          <button
            type="button"
            className="mt-3 block w-full rounded-md border-t border-line px-3 py-2 text-left text-sm hover:bg-selected"
            disabled={loggingOut}
            onClick={() => void logout()}
          >
            Logout
          </button>
        </nav>
        <main id="main-content" tabIndex={-1} className="min-w-0 p-4 sm:p-7">
          <div className="mx-auto max-w-5xl">
            <Outlet context={csrf} />
          </div>
        </main>
      </div>
    </>
  );
}
