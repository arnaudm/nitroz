import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import type { AccountDetail } from '../types';
import { AccountPage } from './account-page';

const LEO: AccountDetail = {
  id: 7,
  email: 'leo@exmaple.com',
  firstName: 'Léo',
  role: 'student',
  programme: '3ème',
  createdAt: '2026-11-28T10:00:00Z',
  lastSeenAt: '2026-11-29T10:00:00Z',
  students: [],
  student: {
    consent: { givenAt: null, reminders: 2, pending: true },
    followers: [{ email: 'parent@exmaple.com', access: 'full', status: 'invited', consent: true }],
    ongoing: null,
    sessions: 3,
    stars: 2,
  },
};

const renderAccount = () =>
  renderWithProviders(<AccountPage />, {
    path: '/admin/comptes/:id',
    route: '/admin/comptes/7',
  });

describe('AccountPage', () => {
  it('montre la fiche et ce qu’on peut faire, sans les réponses', async () => {
    server.use(http.get('/api/admin/accounts/7', () => HttpResponse.json(LEO)));

    renderAccount();

    expect(await screen.findByText('En attente, 2 relances')).toBeInTheDocument();
    expect(
      screen.getByText(/parent@exmaple.com \(suivi complet, invité, parent prévenu\)/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Corriger l’adresse du parent' }),
    ).toBeInTheDocument();
    // une seule classe ouverte : pas de changement de classe
    expect(screen.queryByRole('button', { name: 'Changer de classe' })).not.toBeInTheDocument();
  });

  it('corrige l’adresse du parent après une confirmation qui dit ce qui va se passer', async () => {
    let body: unknown;
    server.use(
      http.get('/api/admin/accounts/7', () => HttpResponse.json(LEO)),
      http.put('/api/admin/accounts/7/parent-email', async ({ request }) => {
        body = await request.json();
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderAccount();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Corriger l’adresse du parent' }),
    );
    expect(screen.getByText(/Les relances repartent de zéro/)).toBeInTheDocument();
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Adresse du parent' }),
      'parent@example.com',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Corriger et renvoyer' }));

    expect(await screen.findByText('C’est fait.')).toBeInTheDocument();
    expect(body).toEqual({ email: 'parent@example.com' });
  });

  it('dit pourquoi une action est refusée', async () => {
    server.use(
      http.get('/api/admin/accounts/7', () => HttpResponse.json(LEO)),
      http.post('/api/admin/accounts/7/email-change', () =>
        HttpResponse.json(
          {
            type: '/problems/email-taken',
            status: 409,
            detail: 'Cette adresse est déjà celle d’un autre compte.',
          },
          { status: 409 },
        ),
      ),
    );
    renderAccount();

    await userEvent.click(await screen.findByRole('button', { name: 'Changer l’adresse' }));
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Nouvelle adresse' }),
      'pris@example.com',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer le lien de confirmation' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Cette adresse est déjà celle d’un autre compte.',
    );
  });

  it('n’existe pas pour qui n’administre pas le site', async () => {
    server.use(http.get('/api/admin/accounts/7', () => problem(404, '/problems/not-found')));

    renderAccount();

    expect(
      await screen.findByRole('heading', { name: 'Cette page n’existe pas' }),
    ).toBeInTheDocument();
  });

  it('signale une erreur serveur', async () => {
    server.use(http.get('/api/admin/accounts/7', () => problem(500, 'about:blank')));

    renderAccount();

    expect(await screen.findByRole('alert')).toHaveTextContent('n’a pas pu être chargé');
  });
});
