import { lazy } from 'react';
import { Link, Route, Routes } from 'react-router';
import { AdminLayout } from '../components/layout/AdminLayout';
import { PageHeading } from '../components/ui/PageHeading';

const Dashboard = lazy(() => import('../pages/Dashboard'));

const placeholderPages = [
  ['topics', 'Topics', 'Topic management will be available after the content API is connected.'],
  [
    'subtopics',
    'Subtopics',
    'Subtopic management will be available after the content API is connected.',
  ],
  [
    'problems',
    'Problems',
    'Problem management will be available after the content API is connected.',
  ],
  ['problems/new', 'New problem', 'The problem editor is planned for a later step.'],
  ['bulk-upload', 'Bulk upload', 'Markdown import is planned for a later step.'],
  ['publishing', 'Publishing', 'The publishing workflow is unavailable.'],
  ['versions', 'Versions', 'Content history and rollback are unavailable.'],
  ['settings', 'Settings', 'This workspace has no editable settings yet.'],
  ['login', 'Sign in', 'GitHub sign-in is unavailable. This workspace is for local development.'],
];

export function AdminRoutes() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        {placeholderPages.map(([path, title, description]) => (
          <Route
            key={path}
            path={path}
            element={<PageHeading title={title} description={description} />}
          />
        ))}
        <Route
          path="*"
          element={
            <>
              <PageHeading
                title="Page not found"
                description="This address does not match an admin route."
              />
              <Link to="/" className="rounded font-medium text-accent underline underline-offset-4">
                Back to dashboard
              </Link>
            </>
          }
        />
      </Route>
    </Routes>
  );
}
