import { screen, waitFor } from '@testing-library/react';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { RequireAuth } from './require-auth';

describe('RequireAuth', () => {
  it('laisse passer un compte connecté', async () => {
    renderWithProviders(<RequireAuth />, { route: '/bienvenue' });

    await waitFor(() => expect(screen.queryByText(/chargement/i)).not.toBeInTheDocument());
    expect(screen.getByTestId('location')).toHaveTextContent('/bienvenue');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('mène à la connexion sans session', async () => {
    server.use(http.get('/api/accounts/me', () => problem(401, '/problems/unauthenticated')));

    renderWithProviders(<RequireAuth />, { route: '/bienvenue' });

    await expect.poll(() => screen.getByTestId('location').textContent).toBe('/connexion');
  });

  it('signale une erreur serveur', async () => {
    server.use(http.get('/api/accounts/me', () => problem(500, 'about:blank')));

    renderWithProviders(<RequireAuth />, { route: '/bienvenue' });

    expect(await screen.findByRole('alert')).toHaveTextContent(/n’a pas pu être chargé/);
  });
});
