import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { aParent, problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { AccountsPage } from './accounts-page';

const asAdmin = () =>
  http.get('/api/accounts/me', () => HttpResponse.json(aParent({ admin: true })));

describe('AccountsPage', () => {
  it('retrouve un compte par adresse ou prénom', async () => {
    server.use(
      asAdmin(),
      http.get('/api/admin/accounts', ({ request }) =>
        HttpResponse.json({
          accounts:
            new URL(request.url).searchParams.get('q') === 'leo'
              ? [
                  {
                    id: 7,
                    email: 'leo@example.com',
                    firstName: 'Léo',
                    role: 'student',
                    programme: '3ème',
                    createdAt: '2026-11-28T10:00:00Z',
                    lastSeenAt: null,
                  },
                ]
              : [],
        }),
      ),
    );
    renderWithProviders(<AccountsPage />);

    await userEvent.type(
      await screen.findByRole('searchbox', { name: 'Adresse e-mail ou prénom' }),
      'leo',
    );

    expect(await screen.findByRole('link', { name: /leo@example.com/ })).toHaveAttribute(
      'href',
      '/admin/comptes/7',
    );
    expect(screen.getByText(/Léo · Élève · 3ème · inscrit le 28\/11\/2026/)).toBeInTheDocument();
  });

  it('n’existe pas pour qui n’administre pas le site', async () => {
    server.use(http.get('/api/accounts/me', () => HttpResponse.json(aParent())));

    renderWithProviders(<AccountsPage />);

    expect(
      await screen.findByRole('heading', { name: 'Cette page n’existe pas' }),
    ).toBeInTheDocument();
  });

  it('signale une recherche qui échoue', async () => {
    server.use(
      asAdmin(),
      http.get('/api/admin/accounts', () => problem(500, 'about:blank')),
    );
    renderWithProviders(<AccountsPage />);

    await userEvent.type(
      await screen.findByRole('searchbox', { name: 'Adresse e-mail ou prénom' }),
      'leo',
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('La recherche n’a pas marché');
  });
});
