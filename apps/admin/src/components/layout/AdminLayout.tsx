import { APPLICATION_NAME } from '@code-library/shared/constants';
import {
  BookOpen,
  ChevronRight,
  CodeXml,
  FilePlus2,
  FileText,
  History,
  LayoutDashboard,
  ListTree,
  Menu,
  RadioTower,
  Settings,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';

const navigation = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/topics', label: 'Topics', icon: BookOpen },
  { path: '/subtopics', label: 'Subtopics', icon: ListTree },
  { path: '/problems', label: 'Problems', icon: FileText },
  { path: '/problems/new', label: 'New problem', icon: FilePlus2 },
  { path: '/bulk-upload', label: 'Bulk upload', icon: Upload },
  { path: '/publishing', label: 'Publishing', icon: RadioTower },
  { path: '/versions', label: 'Versions', icon: History },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export function AdminLayout() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  const main = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname;
      main.current?.focus();
    }
  }, [pathname]);

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_minmax(0,1fr)] md:grid-rows-[auto_1fr]">
      <a
        href="#main-content"
        className="sr-only z-10 rounded-lg bg-panel px-4 py-2 focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-line bg-panel px-4 py-3 sm:px-8 md:col-start-2 md:row-start-1">
        <div className="flex items-center gap-3">
          <button
            ref={menu}
            type="button"
            aria-controls="admin-navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg border border-line p-2 md:hidden"
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            <span className="sr-only">{menuOpen ? 'Close navigation' : 'Open navigation'}</span>
          </button>
          <span className="font-semibold md:hidden">{APPLICATION_NAME}</span>
          <span className="hidden text-sm font-medium md:inline">Admin workspace</span>
        </div>
        <Link
          to="/login"
          className="inline-flex items-center gap-1 rounded text-sm font-medium text-accent"
        >
          Sign in <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </header>
      <aside
        id="admin-navigation"
        className={`${menuOpen ? 'block' : 'hidden'} border-b border-line bg-panel md:col-start-1 md:row-span-2 md:row-start-1 md:block md:border-r md:border-b-0`}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && menuOpen) {
            setMenuOpen(false);
            menu.current?.focus();
          }
        }}
      >
        <div className="hidden min-h-16 items-center gap-2.5 border-b border-line px-5 font-semibold md:flex">
          <CodeXml size={21} className="text-accent" aria-hidden="true" /> {APPLICATION_NAME}
        </div>
        <nav aria-label="Admin navigation" className="grid gap-1 p-3 md:py-5">
          {navigation.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end
              onClick={() => {
                if (menuOpen && pathname === path) menu.current?.focus();
                setMenuOpen(false);
              }}
              className={({ isActive }) =>
                `flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium ${isActive ? 'bg-selected text-accent' : 'text-muted hover:bg-selected hover:text-ink'}`
              }
            >
              <Icon size={17} aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main
        id="main-content"
        ref={main}
        tabIndex={-1}
        className="min-w-0 p-4 py-7 sm:p-8 md:col-start-2 md:row-start-2"
      >
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
