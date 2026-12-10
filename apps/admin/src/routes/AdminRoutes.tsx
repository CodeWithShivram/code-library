import { Link, Navigate, Route, Routes, useSearchParams } from 'react-router';
import { AdminLayout } from '../components/layout/AdminLayout';
import { ThemeToggle } from '../components/layout/ThemeToggle';
import { PageHeading } from '../components/ui/PageHeading';
import { errorMessage, useSession } from '../lib/admin-api';
import { CatalogPage } from '../pages/CatalogPage';
import Dashboard from '../pages/Dashboard';
import { UploadPage } from '../pages/UploadPage';
import { AiImportPage } from '../pages/AiImportPage';

function SignIn({ configured }: { configured: boolean }) {
  const [params] = useSearchParams();
  return (
    <main className="mx-auto max-w-lg p-5 pt-12">
      <div className="card">
        <div className="flex items-start justify-between gap-3">
          <PageHeading
            title="CodeLibrary Admin"
            description="Sign in with your authorized GitHub account."
          />
          <ThemeToggle />
        </div>
        {params.has('error') && (
          <p role="alert" className="mb-4">
            GitHub sign-in failed or this account is not authorized.
          </p>
        )}
        {configured ? (
          <a href="/api/auth/github" className="primary">
            Sign in with GitHub
          </a>
        ) : (
          <p role="status">
            GitHub sign-in setup is required. Add the OAuth settings to the local Worker.
          </p>
        )}
      </div>
    </main>
  );
}

export function AdminRoutes() {
  const session = useSession();
  if (session.isPending)
    return (
      <p className="p-6" role="status">
        Checking sign-in…
      </p>
    );
  if (session.isError)
    return (
      <main className="p-6">
        <p role="alert">{errorMessage(session.error)}</p>
        <button className="control mt-3" onClick={() => void session.refetch()}>
          Retry
        </button>
      </main>
    );
  const { user, csrf, configured } = session.data;
  if (!user || !csrf)
    return (
      <Routes>
        <Route path="/login" element={<SignIn configured={configured} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );

  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route element={<AdminLayout login={user.login} csrf={csrf} />}>
        <Route index element={<Dashboard />} />
        <Route path="topics" element={<CatalogPage key="topic" kind="topic" />} />
        <Route path="subtopics" element={<CatalogPage key="subtopic" kind="subtopic" />} />
        <Route path="problems" element={<CatalogPage key="problem" kind="problem" />} />
        <Route path="upload" element={<UploadPage />} />
        <Route path="import-ai" element={<AiImportPage />} />
        <Route
          path="*"
          element={
            <>
              <PageHeading title="Page not found" description="Choose a page from the sidebar." />
              <Link to="/" className="text-accent underline">
                Back to dashboard
              </Link>
            </>
          }
        />
      </Route>
    </Routes>
  );
}
