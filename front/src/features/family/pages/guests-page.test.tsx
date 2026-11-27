import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { problem } from '@/test/handlers';
import { server } from '@/test/msw-server';
import { renderWithProviders } from '@/test/render';

import { GuestsPage } from './guests-page';

const renderPage = () => renderWithProviders(<GuestsPage />, { route: '/famille/invites' });

describe('GuestsPage', () => {
  it('liste qui suit chaque élève et invite en son nom', async () => {
    let body: unknown;
    server.use(
      http.post('/api/followers', async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(
          {
            id: 9,
            email: 'tonton@example.com',
            access: 'encouragement',
            status: 'invited',
            consent: false,
            expired: false,
          },
          { status: 201 },
        );
      }),
    );
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Qui suit Léo' })).toBeInTheDocument();
    expect(document.title).toBe('Invités · Nitroz');
    expect(screen.getByText('mamie@example.com')).toBeInTheDocument();
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Son adresse e-mail' }),
      'tonton@example.com',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer l’invitation' }));

    await expect
      .poll(() => body)
      .toEqual({ studentId: 1, email: 'tonton@example.com', access: 'encouragement' });
  });

  it('explique qu’inviter se fait en suivi complet', async () => {
    server.use(http.get('/api/followers', () => HttpResponse.json({ students: [] })));
    renderPage();

    expect(await screen.findByText(/se fait en suivi complet/)).toBeInTheDocument();
  });

  it('dit quand les invités n’ont pas pu être chargés', async () => {
    server.use(http.get('/api/followers', () => problem(500, 'about:blank')));
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('n’ont pas pu être chargés');
  });
});
