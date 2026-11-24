import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aStudent, problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { LoginLinkPage } from './login-link-page';

const renderPage = () =>
  renderWithProviders(<LoginLinkPage />, {
    path: '/connexion/lien/:token',
    route: '/connexion/lien/jeton-du-mail',
  });

describe('LoginLinkPage', () => {
  it('connecte avec le jeton du lien, une seule fois', async () => {
    const tokens: unknown[] = [];
    server.use(
      http.post('/api/accounts/login/token', async ({ request }) => {
        tokens.push(await request.json());
        return HttpResponse.json(aStudent({ onboarded: true }));
      }),
    );
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'C’est bon, tu es connecté' }),
    ).toBeInTheDocument();
    expect(document.title).toBe('C’est bon, tu es connecté · Nitroz');
    expect(tokens).toEqual([{ token: 'jeton-du-mail' }]);

    await userEvent.click(screen.getByRole('link', { name: 'Continuer' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/aujourdhui');
  });

  it('explique un lien déjà utilisé', async () => {
    server.use(
      http.post('/api/accounts/login/token', () => problem(410, '/problems/login-link-used')),
    );
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'Ce lien a déjà servi' }),
    ).toBeInTheDocument();
  });

  it('explique un lien expiré et propose d’en recevoir un nouveau', async () => {
    server.use(
      http.post('/api/accounts/login/token', () => problem(410, '/problems/login-link-expired')),
    );
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'Ce lien ne marche plus' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Recevoir un nouveau lien' })).toHaveAttribute(
      'href',
      '/connexion',
    );
  });
});
