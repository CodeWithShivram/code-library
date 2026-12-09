import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Suspense, useState } from 'react';
import { AdminRoutes } from '../routes/AdminRoutes';
import { ErrorBoundary } from './ErrorBoundary';
import { readAdminEnvironment } from '../lib/environment';

function AdminProviders() {
  readAdminEnvironment(import.meta.env.VITE_ADMIN_API_BASE_URL);
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <Suspense
        fallback={
          <p className="p-6" role="status">
            Loading the admin workspace…
          </p>
        }
      >
        <AdminRoutes />
      </Suspense>
    </QueryClientProvider>
  );
}

export function AdminApp() {
  return (
    <ErrorBoundary>
      <AdminProviders />
    </ErrorBoundary>
  );
}
