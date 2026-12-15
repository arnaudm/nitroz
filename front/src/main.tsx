import './observability';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router';

import { ErrorBoundary } from '@/components/layout/error-boundary';
import { listenForInstall } from '@/lib/install';
import { queryClient } from '@/lib/query-client';
import { reloadOnNewBuild } from '@/lib/reload-on-new-build';
import { router } from '@/routes';

import './index.css';

listenForInstall();

reloadOnNewBuild(() => {
  const next = router.state.navigation.location;
  return next ? `${next.pathname}${next.search}${next.hash}` : null;
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>,
);
