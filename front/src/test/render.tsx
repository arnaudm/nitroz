import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';

// Où l'écran a mené : un test lit `screen.getByTestId('location')`
function LocationProbe() {
  return <output data-testid="location">{useLocation().pathname}</output>;
}

// Un client neuf par test : un cache partagé entre les tests les fait passer ou
// échouer selon leur ordre. Les réessais sont coupés pour qu'une erreur remonte
// immédiatement. `path` et `route` servent les pages qui lisent leurs paramètres.
// Le routeur est un routeur « data », comme dans l'app : ScrollRestoration et
// les autres API qui en dépendent y fonctionnent.
export function renderWithProviders(
  ui: ReactElement,
  { path = '*', route = '/' }: { path?: string; route?: string } = {},
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const router = createMemoryRouter(
    [
      {
        path,
        element: (
          <>
            {ui}
            <LocationProbe />
          </>
        ),
      },
      { path: '*', element: <LocationProbe /> },
    ],
    { initialEntries: [route] },
  );

  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}
