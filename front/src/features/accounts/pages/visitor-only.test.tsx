import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';

import { aParent, aStudent, problem } from '@/test/handlers';
import { server } from '@/test/msw-server';

import { VisitorOnly } from './visitor-only';

// La garde entoure une vraie page : le test voit si elle s'affiche
function renderAt(route: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(
    [
      {
        element: <VisitorOnly />,
        children: [
          { path: '/', element: <h1>Accueil</h1> },
          { path: '/connexion', element: <h1>Se connecter</h1> },
          { path: '/inscription', element: <h1>Créer mon compte</h1> },
        ],
      },
      { path: '*', element: <h1>Mon espace</h1> },
    ],
    { initialEntries: ['/mentions-legales', route], initialIndex: 1 },
  );
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

describe('VisitorOnly', () => {
  it('mène l’élève connecté à aujourd’hui, sans montrer l’accueil', async () => {
    server.use(
      http.get('/api/accounts/me', () => HttpResponse.json(aStudent({ onboarded: true }))),
    );

    const router = renderAt('/');

    expect(screen.queryByRole('heading', { name: 'Accueil' })).not.toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Mon espace' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/aujourdhui');
    // l'adresse est remplacée : le retour arrière ne ramène pas à l'accueil
    expect(router.state.historyAction).toBe('REPLACE');
    expect(screen.queryByRole('heading', { name: 'Accueil' })).not.toBeInTheDocument();
  });

  it('mène à la bienvenue l’élève qui ne l’a pas finie', async () => {
    const router = renderAt('/connexion');

    await screen.findByRole('heading', { name: 'Mon espace' });
    expect(router.state.location.pathname).toBe('/bienvenue');
  });

  it('mène l’adulte à l’espace famille', async () => {
    server.use(http.get('/api/accounts/me', () => HttpResponse.json(aParent())));

    const router = renderAt('/inscription');

    await screen.findByRole('heading', { name: 'Mon espace' });
    expect(router.state.location.pathname).toBe('/famille');
  });

  it('montre la page au visiteur', async () => {
    server.use(http.get('/api/accounts/me', () => problem(401, '/problems/unauthenticated')));

    const router = renderAt('/connexion');

    expect(await screen.findByRole('heading', { name: 'Se connecter' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/connexion');
  });

  it('montre la page quand le serveur ne répond pas', async () => {
    server.use(http.get('/api/accounts/me', () => problem(502, 'about:blank')));

    renderAt('/');

    expect(await screen.findByRole('heading', { name: 'Accueil' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
