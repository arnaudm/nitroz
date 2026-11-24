import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

// Où l'écran a mené : un test lit `screen.getByTestId('location')`
function LocationProbe() {
  return <output data-testid="location">{useLocation().pathname}</output>;
}

// Un client neuf par test : un cache partagé entre les tests les fait passer ou
// échouer selon leur ordre. Les réessais sont coupés pour qu'une erreur remonte
// immédiatement. `path` et `route` servent les pages qui lisent leurs paramètres.
export function renderWithProviders(
  ui: ReactElement,
  { path = '*', route = '/' }: { path?: string; route?: string } = {},
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path={path} element={ui} />
          <Route path="*" element={null} />
        </Routes>
        <LocationProbe />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
